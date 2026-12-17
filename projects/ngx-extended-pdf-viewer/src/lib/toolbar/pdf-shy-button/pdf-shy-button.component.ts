import { AfterContentInit, AfterViewInit, Component, computed, contentChild, effect, ElementRef, inject, input, OnDestroy, OnInit, Renderer2, viewChild } from '@angular/core';
import { IPDFViewerApplication } from '../../options/pdf-viewer-application';
import { PdfCspPolicyService } from '../../pdf-csp-policy.service';
import { PDFNotificationService } from '../../pdf-notification-service';
import { ResponsiveCSSClass } from '../../responsive-visibility';
import { PdfShyButtonService } from './pdf-shy-button-service';
import { shyButtonAria } from './shy-button-aria';

@Component({
  selector: 'pdf-shy-button',
  styleUrls: ['./pdf-shy-button.component.scss'],
  templateUrl: './pdf-shy-button.component.html',
  host: { '[attr.role]': 'null' },
  standalone: false
})
export class PdfShyButtonComponent implements OnInit, AfterViewInit, AfterContentInit, OnDestroy {
  public primaryToolbarId = input.required<string>();

  public secondaryMenuId = input<string>('');

  public cssClass = input<ResponsiveCSSClass>('invisible');

  public eventBusName = input<string | undefined>(undefined);

  public l10nId = input<string>('');

  public l10nLabel = input<string>('');

  public title = input<string>('');

  public toggled = input<boolean>(false);

  /** #3295 the button switches something on and off: screen readers announce `toggled` as "pressed" */
  public toggleButton = input<boolean>(false);

  public disabled = input<boolean>(false);

  public order = input<number>(99999);

  public action = input<((htmlEvent?: Event, isSecondaryMenue?: boolean) => void) | undefined>(undefined);

  public closeOnClick = input<boolean>(true);

  public onlySecondaryMenu = input<boolean>(false);

  public ariaHasPopup = input<boolean | 'true' | 'menu' | 'dialog'>(false);

  public ariaControls = input<string | undefined>(undefined);

  public role = input<string | undefined>(undefined);

  public image = input<string>('');

  private PDFViewerApplication: IPDFViewerApplication | undefined;

  private disabledObserver: MutationObserver | undefined;

  public renderContent = false;

  public buttonRef = viewChild<ElementRef>('buttonRef');

  public nestedContent = contentChild<ElementRef>('nestedContent');

  public aria = computed(() =>
    shyButtonAria({
      toggled: this.toggled(),
      toggleButton: this.toggleButton(),
      role: this.role(),
      ariaHasPopup: this.ariaHasPopup(),
      ariaControls: this.ariaControls(),
    }),
  );

  // Computed signal that validates and sanitizes the SVG string
  // Returns sanitized HTML for use in both primary toolbar and secondary toolbar
  public imageHtml = computed(() => {
    const value = this.image();
    if (!value) return undefined;

    const svgTags = new Set([
      // 'a' is not allowed!
      'animate',
      'animateMotion',
      'animateTransform',
      'audio',
      'canvas',
      'circle',
      'clipPath',
      'defs',
      'desc',
      'discard',
      'ellipse',
      'feBlend',
      'feColorMatrix',
      'feComponentTransfer',
      'feComposite',
      'feConvolveMatrix',
      'feDiffuseLighting',
      'feDisplacementMap',
      'feDistantLight',
      'feDropShadow',
      'feFlood',
      'feFuncA',
      'feFuncB',
      'feFuncG',
      'feFuncR',
      'feGaussianBlur',
      'feImage',
      'feMerge',
      'feMergeNode',
      'feMorphology',
      'feOffset',
      'fePointLight',
      'feSpecularLighting',
      'feSpotLight',
      'feTile',
      'feTurbulence',
      'filter',
      'foreignObject',
      'g',
      'iframe',
      'image',
      'line',
      'linearGradient',
      'marker',
      'mask',
      'metadata',
      'mpath',
      'path',
      'pattern',
      'polygon',
      'polyline',
      'radialGradient',
      'rect',
      'script',
      'set',
      'stop',
      'style',
      'svg',
      'switch',
      'symbol',
      'text',
      'textPath',
      'title',
      'tspan',
      'unknown',
      'use',
      'video',
      'view',
    ]);

    // Validation: only <svg> and SVG tags are allowed
    const tags = value.split('<').filter((tag) => tag.length > 0);
    const legal = tags.every((tag) => tag.startsWith('svg') || tag.startsWith('/') || svgTags.has(tag.split(/\s|>/)[0]));
    if (!legal) {
      throw new Error('Illegal image for PDFShyButton. Only SVG images are allowed. Please use only the tags <svg> and <path>. ' + value);
    }

    // Return validated raw SVG - sanitization happens in updateButtonImage and pipe
    return value;
  });

  // #3306 modified by ngx-extended-pdf-viewer
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** The viewer this button belongs to. Its secondary menu shows the button. */
  public viewer(): Element | null {
    return this.host.closest?.('ngx-extended-pdf-viewer') ?? null;
  }
  // #3306 end of modification by ngx-extended-pdf-viewer

  constructor(
    private readonly pdfShyButtonServiceService: PdfShyButtonService,
    private readonly renderer: Renderer2,
    notificationService: PDFNotificationService,
    private readonly pdfCspPolicyService: PdfCspPolicyService,
  ) {
    effect(() => {
      this.PDFViewerApplication = notificationService.onPDFJSInitSignal();
    });

    // Replace ngOnChanges: update service when any input changes
    effect(() => {
      // Track all inputs to trigger effect on any change
      this.primaryToolbarId();
      this.secondaryMenuId();
      this.cssClass();
      this.eventBusName();
      this.l10nId();
      this.l10nLabel();
      this.title();
      this.toggled();
      this.toggleButton();
      this.disabled();
      this.order();
      this.action();
      this.closeOnClick();
      this.onlySecondaryMenu();
      this.ariaHasPopup();
      this.ariaControls();
      this.role();
      this.image();

      // Service update runs whenever any input changes
      this.pdfShyButtonServiceService.update(this);
    });
  }

  public ngAfterViewInit(): void {
    this.updateButtonImage();
    this.keepDisabled();
  }

  public ngOnDestroy(): void {
    this.disabledObserver?.disconnect();
  }

  /**
   * pdf.js enables and disables some of our buttons itself (e.g. the zoom buttons at the zoom
   * limits, the editor buttons when a document has loaded). That overwrites the `disabled`
   * binding, and Angular only writes it again when [disabled] changes. So while [disabled] is
   * true, put it back.
   */
  private keepDisabled(): void {
    const button = this.buttonRef()?.nativeElement as HTMLButtonElement | undefined;
    if (!button || typeof MutationObserver === 'undefined') {
      return;
    }
    this.disabledObserver = new MutationObserver(() => {
      if (this.disabled() && !button.disabled) {
        button.disabled = true;
      }
    });
    this.disabledObserver.observe(button, { attributes: true, attributeFilter: ['disabled'] });
  }

  public ngOnInit(): void {
    this.pdfShyButtonServiceService.add(this);
  }

  public onClick(htmlEvent: Event): void {
    if (htmlEvent instanceof KeyboardEvent && htmlEvent.key !== 'Enter' && htmlEvent.key !== ' ') {
      return;
    }

    const actionFn = this.action();
    const eventName = this.eventBusName();

    if (actionFn) {
      actionFn(htmlEvent, false);
      htmlEvent.preventDefault();
    } else if (eventName) {
      this.PDFViewerApplication?.eventBus.dispatch(eventName);
      htmlEvent.preventDefault();
    }
  }

  public updateButtonImage() {
    const btnRef = this.buttonRef();
    if (btnRef) {
      const el = btnRef.nativeElement;
      const imageHtmlValue = this.imageHtml();

      if (imageHtmlValue && typeof imageHtmlValue === 'string') {
        const temp = this.renderer.createElement('div');
        // imageHtmlValue is already sanitized by pdfCspPolicyService.sanitizeHTML in imageHtml computed
        // Use addTrustedHTML to properly handle Trusted Types
        this.pdfCspPolicyService.addTrustedHTML(temp, imageHtmlValue);
        const image = temp.children[0];
        // During server-side rendering, addTrustedHTML() doesn't create the image.
        if (image && !el.innerHTML.includes(image.innerHTML)) {
          // if using SSR, the HTML code may already be there
          this.renderer.appendChild(el, image);
        }
      } else {
        // Only clear the SVG image previously injected by this method;
        // leave the Angular-managed label span (rendered in the template
        // for Fluent's screen-reader translation) alone. Snapshot first —
        // iterating a live NodeList while removing skips every other child.
        const children: ChildNode[] = Array.from(el.childNodes);
        for (const child of children) {
          if (
            child.nodeType === Node.ELEMENT_NODE &&
            (child as Element).tagName.toLowerCase() === 'svg'
          ) {
            this.renderer.removeChild(el, child);
          }
        }
      }
    }
  }

  ngAfterContentInit() {
    if (this.primaryToolbarId() === 'nestedComponent') {
      this.renderContent = !!this.nestedContent();
      console.log('renderContent', this.renderContent);
    }
  }
}
