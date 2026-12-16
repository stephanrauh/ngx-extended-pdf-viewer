# ngx-extended-pdf-viewer

Welcome to `ngx-extended-pdf-viewer` – a powerful, full-featured PDF viewer for Angular applications. Whether you're building enterprise tools or internal utilities, this library gives you the control and customization options you need, all while preserving a native-like viewing experience.

Built on Mozilla’s pdf.js and extended with dozens of enhancements, it's ideal for serious applications that demand more than just basic PDF display.

[![npm weekly downloads](https://img.shields.io/npm/dw/ngx-extended-pdf-viewer.svg)](https://www.npmjs.com/package/ngx-extended-pdf-viewer)
[![npm monthly downloads](https://img.shields.io/npm/dm/ngx-extended-pdf-viewer.svg?style=flat)](https://www.npmjs.com/package/ngx-extended-pdf-viewer)
[![npm all-time downloads](https://img.shields.io/npm/dt/ngx-extended-pdf-viewer.svg)](https://www.npmjs.com/package/ngx-extended-pdf-viewer)
[![showcase](https://img.shields.io/badge/showcase-pdfviewer.net-blue)](https://pdfviewer.net)
[![version](https://badge.fury.io/js/ngx-extended-pdf-viewer.svg)](https://badge.fury.io/js/ngx-extended-pdf-viewer)
[![license](https://img.shields.io/badge/License-Apache%202.0-brightgreen.svg)](https://github.com/stephanrauh/ngx-extended-pdf-viewer/blob/main/projects/ngx-extended-pdf-viewer/LICENSE)

---

## 🚀 Getting Started

### Prerequisites

⚠️ **Versions 26 and later require Angular 19, 20, 21, or 22.** If you're using Angular 17 or 18, please continue using version 25.6.4.

**Why this breaking change?** There are many reasons: Version 26 supports zone-less Angular and migrates to signals. And Angular 18 exited its Long-Term Support (LTS) phase, and security vulnerability CVE-2025-66035 will not be fixed in Angular 17 or 18. Updating to Angular 19 ensures your application continues to receive critical security patches.

In general, I aim to support the last four Angular versions (roughly two years of updates), but sometimes security requirements force me to raise the minimum version sooner.

📢 **Version 32 is the last version to support Angular 19. Version 33 will require Angular 20 or newer.** Angular 19 has reached its end of life, so security fixes for Angular, such as CVE-2026-69151 and CVE-2026-68945, aren't published for it anymore. Please plan your Angular update.

**Is there a migration schematic?** No - because migrating to ngx-extended-pdf-viewer shouldn't be a big deal. The library uses signals internally, but that hardly ever shows in your application, unless you're using `@ViewChild` to access properties of ngx-extended-pdf-viewer. Even then, solving the error messages should be easy. Adopting zone-less Angular was also surprisingly easy, at least in my showcase. I hope you'll experience a similarly smooth transition!

✅ **Zoneless Angular Support (21 and 22)**

**ngx-extended-pdf-viewer fully supports zoneless change detection in Angular 21 and 22.** The library works seamlessly in both zone.js and zoneless applications with zero configuration required.

**Using Zoneless (the default in Angular 21 and 22):**
Simply use the library as normal - it will automatically detect zoneless mode and trigger change detection appropriately. You'll have to use `cdr.markForCheck()` every once in a while, but I assume you're already familiar with that pattern.

**Using Zone.js (Optional):**
If you prefer to use zone.js in your Angular 21 or 22 application, add this to your `app.config.ts`:

```typescript
import { provideZoneChangeDetection } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // ... other providers
  ],
};
```

Both modes are fully supported with the same API and features. See the [changelog](./changelog.md) for details on the zoneless implementation.

### Installation

Install via npm:

```bash
npm add ngx-extended-pdf-viewer
```

**Peer dependencies:**

| Package           | Version            |
| ----------------- | ------------------ |
| `@angular/core`   | `>=19.0.0 <23.0.0` |
| `@angular/common` | `>=19.0.0 <23.0.0` |

### 2. Usage in Your Angular Component

In your component HTML:

```html
<ngx-extended-pdf-viewer [src]="'assets/example.pdf'"></ngx-extended-pdf-viewer>
```

**For NgModule-based applications:**

```ts
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

@NgModule({
  imports: [NgxExtendedPdfViewerModule],
})
export class AppModule {}
```

**For standalone components (Angular 19+):**

```ts
import { Component } from '@angular/core';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [NgxExtendedPdfViewerModule],
  template: `<ngx-extended-pdf-viewer [src]="'assets/example.pdf'"></ngx-extended-pdf-viewer>`,
})
export class PdfViewerComponent {}
```

**Or configure in main.ts for application-wide availability:**

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

bootstrapApplication(AppComponent, {
  providers: [
    importProvidersFrom(NgxExtendedPdfViewerModule),
    // other providers...
  ],
});
```

> 🧭 For hands-on examples and step-by-step guides, visit the [showcase](https://pdfviewer.net) and the [getting started page](https://pdfviewer.net/extended-pdf-viewer/getting-started).

---

## 🔐 Security Notice

⚠️ **Please use the latest `32.x`, `31.x`, `30.x` or `29.x` release (or the latest `28.x` if you're staying on that line). Older versions are known to be vulnerable.**

**[CVE-2026-16633](https://github.com/mozilla/pdf.js/security/advisories/GHSA-hq66-cqwq-w95j) (high) - fixed in `28.1.1` and in `29.0.0-rc.3`.** A malicious PDF could run JavaScript in the context of your page. The flaw is in pdf.js 5.6.83 and newer, so **every earlier `28.x` release, and `29.0.0-rc.0` through `rc.2`, are affected** - please update. Mozilla's fix landed in pdf.js 6.2.108; version 29 cherry-picked it, and since version 30 the bundled engine *is* 6.2.108, so it carries the fix natively.

This library ships `enableScripting=false` by default, unlike pdf.js itself, which limited the exposure - but not for the XFA part of the issue, so don't assume you were safe.

Since `28.1.2` the package also contains `sbom.json` (CycloneDX), `vex.json` and `pdfjs-provenance.json`. Because the patched engine keeps the version number of the pdf.js release it derives from, your dependency scanner would otherwise keep reporting this CVE; the VEX tells it the fix is already in.

**[CVE-2024-4367](https://nvd.nist.gov/vuln/detail/CVE-2024-4367) (critical) - fixed in `20.0.2`.** Exploit via malicious PDF files. Thanks to GitHub users ScratchPDX and Deepak Shakya for reporting the issue promptly.

---

## 🧩 Core Features

- 🎨 **Customizable toolbar and UI** - Hide/show any button, customize layout
- 🔍 **Advanced search capabilities** - Find text, highlight all, multiple search terms, regex support
- 📝 **Comprehensive form support** - Standard and XFA forms with two-way data binding
- ✏️ **PDF annotation and editing** - Text, images, ink drawings, highlights, stamps, signatures
- 🔄 **Page reordering** - Drag and drop pages via thumbnails (v24.2+)
- 📊 **Multiple viewing modes** - Single page, book mode, infinite scroll, side-by-side
- 🎯 **Zoom control** - Programmatic zoom, fit-to-width/height, custom levels, pinch zoom
- 🗂️ **Rich sidebar** - Thumbnails, document outline, attachments, layers
- 🌍 **Internationalization** - Built-in support for dozens of languages
- 📱 **Mobile optimization** - Touch gestures, responsive design, mobile-friendly zoom
- 🖱️ **Drag-and-drop support** - Load PDFs by dropping files onto the viewer
- 🖥️ **Fullscreen mode** - Immersive viewing experience
- ♿ **Accessibility** - Keyboard navigation, screen reader support, focus indicators. Always a work in progress, never good enough, but a priority of mine!
- 🖼️ **High-resolution rendering** - Dynamically detects your browser's capabilities to unlock high zoom factors and crisp rendering of fine-grained PDF files
- 🎛️ **Advanced JavaScript API** - Popup positioning, custom find controllers, annotation events
- 🚀 **Performance optimized** - Canvas size detection, memory leak prevention, efficient rendering
- 🔗 **Direct pdf.js API access** - Full TypeScript support for low-level operations
- 🔒 **Security features** - CSP compatibility, XSS protection

Regarding security: I'm not perfect - it's always a best-effort approach without guarantees. I'm 100% committed, but I need your help, and even so, in the long run, errors are inevitable. The art is to close vulnerabilities before a hacker can exploit them - and that's a joint effort. Together, we'll manage. Don't hesitate to report bugs and vulnerabilities as soon as possible!

<sub>See the full list of [features on the showcase site](https://pdfviewer.net).</sub>

---

## 📦 Version Highlights

### Version 32

Version 32 updates the stable bundle to pdf.js 6.5 and lets you show several PDF viewers on the same page. It's the last version to support Angular 19.

**New for end users:**

- **pdf.js 6.5** (since 32.1.0, the bleeding-edge bundle runs a developer preview of pdf.js 7.0): form scripts handle radio buttons and checkboxes correctly, multiline text fields no longer wrap text unnecessarily, encrypted PDF files with encrypted streams or metadata open correctly, and JPEG 2000 images decode faster.
- **Smoother pinch zoom** ([#3069](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3069)): the page follows the fingers without drifting, jumping or flashing, also in iOS Safari, and trackpad pinch zoom in Safari no longer zooms twice.
- **Accessibility** ([#3304](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3304), [#3310](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3310)): screen readers announce the find result once and read the names of the dialogs, toggle buttons are visible in Windows high-contrast mode, book mode turns pages without animation when the operating system asks for reduced motion, and outline entries are big enough to tap.
- **Dialogs and editor toolbars follow the viewer's theme** instead of the operating system's dark mode, so they no longer show light text on a light background.
- **Eraser**: now it works on the whole page, on rotated pages and on restored drawings, too.
- **Book mode fits into the viewer** ([#3316](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3316)): with "page fit", the bottom edge of the book is no longer hidden behind a scrollbar, and a click on the corner of a page turns it reliably. The book is about 2% smaller than before. If you compare screenshots of book mode, update them.

**New for developers:**

- **Several viewers on one page** ([#3306](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3306)): each viewer shows its own document and keeps its own page, zoom, search, forms, editors and print job. Keyboard shortcuts and `window.print()` act on the viewer the user clicked or focused last. `pdfDefaultOptions` apply to every viewer on the page, and all viewers share one theme.
- **`[theme]="'auto'"`** ([#3305](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3305)) follows the operating system's dark mode and switches when the user changes it.
- **Rendering in a background thread** keeps the page responsive while a complex PDF renders. It's experimental and off by default; try it with `pdfDefaultOptions.disableWorkerRendering = false`.

**Deprecated:**

- The iFrame work-around for several PDF files on one page. Use several `<ngx-extended-pdf-viewer>` components instead.
- `IOSCanvasOptimizationService` does nothing anymore.

### Version 31

Version 31 updates to pdf.js 6.4 in both bundles.

**New for end users:**

- **pdf.js 6.4**: highlighting and drawing are built on Mozilla's reworked editors, a two-finger gesture pans the document while you pinch, large JPEG images need noticeably less memory, and PDF files with CMYK colors are rendered with color management.
- **Eraser**: erases parts of drawings and free-hand highlights. Contributed by legraina.
- **Book mode**: right-to-left books turn their pages from left to right, and zooming in keeps both pages side by side. Zoomed in beyond the page size, the viewer activates the hand tool, so a drag moves the page instead of turning it.
- **Older browsers work again**: browsers that need the legacy bundle now get the legacy worker and scripting sandbox, too ([#3273](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3273)).
- **Accessibility**: screen readers hear which editor is active and which panels and menu entries are switched on. Closing the find bar with Escape puts the focus back into the document.

**New for developers:**

- **`[showEraserEditor]`, `[disableEraserEditor]`** for the eraser, and **`[showUndoRedoButtons]`, `[disableUndoRedoButtons]`** for undo and redo buttons, handy on tablets. Contributed by legraina. The undo and redo buttons are hidden by default (the 31.0.0 alphas showed them); `[showUndoRedoButtons]="'xxxl'"` shows them.
- **Responsive visibility level `'xxxl'`**: the button stays in the toolbar when it's at least 1000 pixels wide and moves to the secondary menu otherwise.
- **Error card** ([#3241](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3241)): `[showLoadingErrorMessage]="true"` shows a translated error card when a PDF fails to load, and `[loadingErrorMessage]` replaces its headline. Contributed by Julian-B90. `(pdfLoadingFailed)` now fires once instead of twice.
- **`iccUrl`**: the new default option pointing to the ICC color profile in the `iccs` folder of the assets ([#3275](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3275)). Thanks to 404mat!
- **`NgxExtendedPdfViewerService.find()`** accepts a `RegExp`, `[pageLabel]` works on load, and `deletePages()` works again.

**Bug fixes:**

- Book mode opens at `[page]` instead of on the cover, honors `[enableFlipByDrag]` and `[showPageCorners]` when they're set from the start, and the page layout buttons leave book mode again.
- Buttons disabled with `[disableZoomButtons]`, `[disableSpreadButton]` and the other `[disable…]` flags stay disabled after the document has loaded.
- XFA forms: check boxes and radio buttons are visible even with a CSS reset like `@tailwindcss/forms`.
- The entries of the secondary menu are aligned again.

#### ❗ Breaking changes:

- **`[textLayer]="false"`** now really switches the text layer off and hides the select tool button ([#3292](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3292), reported long ago in [#1004](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/1004)). Until now the text layer was rendered anyway, so text remained selectable. If you need text selection, highlighting selected text, or screen reader support, remove the attribute.
- **`getFormData()`** now reports the value of form fields the user hasn't changed, too; they used to be `undefined` (since version 13). If you used `value === undefined` to find the fields the user hasn't edited, compare `value` with `fieldValue` instead.
- **XFA radio buttons**: `(formDataChange)` reports a group of radio buttons under the group's name (e.g. `form1.page.ContactBy`); it used to use the name of the surrounding subform.
- **Book mode reading direction**: when the UI language is Arabic, Hebrew, Persian or Urdu, books now open on the left and turn their pages from left to right. Use `[readingDirection]="'ltr'"` to keep the old behavior.
- **CSS**: if you style the viewer with your own CSS, check the button classes, the menu checkmark and the view switcher padding. The [changelog](./changelog.md) (31.0.0-alpha.0) lists the details.
- **Document properties dialog** (minor): it now looks like the comment dialog: rounded corners, 13px text, and a blue "Close" button ([#3241](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues/3241)). If you style it with your own CSS, note that its markup has changed: the rows sit inside a `.mainContainer`, the separators are `.dialogSeparator` and the button row is a `.dialogButtonsGroup`. The Close button has the class `primaryButton` instead of `dialogButton secondaryButton`. The SCSS variables `$document-properties-*` are gone. The ids are unchanged.

### Version 30

Version 30 updates to pdf.js 6.2 in both bundles and stops the viewer from modifying the page it lives on.

**New for end users:**

- **Digital signature properties**: pdf.js 6.2's panel lists every signature of a signed PDF, with a banner summarising the result. It stays hidden until you supply a verifier - see below.
- **Older browsers get a bundle that fits them**: the `-es5` bundle is now compiled for Chrome/Edge 80, Firefox 78, Safari 13.1 and iOS 13.4, and the switch that picks it detects what the modern bundle actually needs. Safari 17.4 to 18.3 in particular used to load the modern bundle and fail on it.

**Verifying signatures is your decision.** Firefox's viewer validates signatures through NSS; a web page has no equivalent, and the hard part isn't parsing the PKCS#7 blob but choosing which root certificates to trust. That's why pdf.js ships no verifier for the browser and why this library doesn't invent one. Pass your own and the panel comes to life:

```typescript
verifier: PdfSignatureVerifier = {
  async verify(signature) {
    // your PKCS#7 check and trust decision
    return { status: 'verified', certificate: { subjectCN: 'Jane Doe' } };
  },
};
```

```html
<ngx-extended-pdf-viewer [src]="pdf" [signatureVerifier]="verifier"></ngx-extended-pdf-viewer>
```

Reporting `verified` is a claim your application makes; the library forwards it to the panel unchanged.

**Breaking:** the viewer no longer writes to your `<html>` tag. If you style the viewer from the outside with selectors like `html[dir='rtl'] ngx-extended-pdf-viewer .toolbarButton`, switch to `ngx-extended-pdf-viewer .body[dir='rtl'] .toolbarButton`; if you read `--viewer-container-height`, `--viewsManager-width` or `color-scheme` from `document.documentElement`, they now live on the viewer's own `.html` element. Custom templates passed via `[customPdfViewer]` must keep the `.html` and `.body` wrappers around `#outerContainer`.

### Version 29

Version 29 updates to pdf.js 6.1 and adds an API for building a document out of several files.

**New for end users:**

- **Media annotations**: RichMedia and Screen annotations that carry embedded audio or video now render.
- **Book mode turns pages again**: the hand tool used to swallow the drag gesture that flips a page. It's now switched off automatically while book mode is active, and you get it back when you leave book mode. Previously this only happened if you also set `[showPageFlipButton]="true"`.

**New for developers:**

- **`mergeDocument()`**: add another PDF file or an image to the document on screen, at any position — including **before the first page**, which the sidebar's "Add file" button can't do. Pass a URL, a `File`, a `Blob`, the raw bytes or an `ImageBitmap`, plus optionally `insertAfterPage` (counting from 1; `0` puts the pages in front), `includePages`, `excludePages`, and the `password` of an encrypted file.
- **`deletePages()`**: remove pages by number, e.g. `deletePages([1, [8, 10]])`. Both methods resolve once the new document is on screen and keep pages the user reordered in the sidebar where they are.
- **`extractPages()`**: the low-level escape hatch — pdf.js's own (0-based) page descriptions, passed through unchanged.
- **`[supportsDownloading]="false"`**: hides the download and save buttons *and* switches the download manager off — a stronger lock than `[showDownloadButton]="false"`, which only hides the button.
- **`exactOptionalPropertyTypes` support**: the library compiles in projects that enable the flag, and it builds with the flag enabled itself, so this stays fixed (#3239).

**Bug fixes:**

- The CMap files and the standard fonts are found again. Both URLs pointed *next to* the assets folder instead of into it, so they ended up at the root of your application: CJK documents silently lost their CMaps, and files using one of the 14 standard fonts fell back to a substitute font. If you set `cMapUrl` or `standardFontDataUrl` yourself to work around this, you can drop that (#3232).
- `addImageToAnnotationLayer()` and `addHighlightToAnnotationLayer()` no longer crash with "Failed to execute 'transferToImageBitmap'" when a coordinate lands outside the page — easy to hit with pixel values, which refer to the page as it is rendered on screen.
- Checkboxes and radio buttons keep their familiar plain look instead of the heavier canvas-drawn style pdf.js 6.1 introduced.

#### ❗ Breaking changes:

- **Free-text editor events** (#3238): the `annotationEditorEvent` that carries the typed text now has `type: 'textChanged'` instead of `type: 'commit'`. Two events used to arrive as `commit` — one from the base editor, one from the free-text editor — and you couldn't tell them apart. `commit` now consistently means "an annotation was committed" for every editor type. **If you listen for `commit` to read the entered text, switch to `textChanged`.** That event also gained the `editorType` field it was missing.

### Version 28

Version 28 updates to pdf.js 6.0 and adds Angular 22 support.

**New for end users:**

- **Merge PDFs and images**: A new "Add file" button in the sidebar lets users append another PDF or an image to the current document. Enable with `[enableMerge]="true"`.
- **Auto-detected links**: URLs and email addresses in the text layer are turned into clickable links automatically.
- **Highlight shortcut** (opt-in): A small "Highlight" button appears next to selected text. Enable with `pdfDefaultOptions.enableHighlightFloatingButton = true`.
- **Improved accessibility**: Toolbar buttons now expose their localized name to screen readers.
- **Works in hidden tabs and lazy-loaded routes**: Mounting the viewer inside an inactive Material tab or a lazy route used to behave erratically. It now starts up correctly once it becomes visible, and the navigation inputs you set up front are applied at that moment.

**New for developers:**

- **Angular 22 support**: ngx-extended-pdf-viewer 28 supports Angular 19, 20, 21, and 22.
- **`ng add` works with Angular 22**: The schematic recognizes Angular 17+'s `@angular/build:application` builder (the default in the Angular 22 scaffold) and raises the production bundle budget so your first `ng build` doesn't fail because of the viewer's size.
- **`[theme]` plays nicely with the host app's theming**: Setting `[theme]` no longer conflicts with Angular Material's automatic light/dark detection.
- **Hidden tabs & lazy routes**: `[page]`, `[nameddest]`, and `scrollPageIntoView()` are queued and replayed once the viewer becomes visible. A new "Hidden tabs & lazy routes" showcase page demonstrates the setup.
- **CSP-friendly image decoding**: Set `pdfDefaultOptions.useWasm = false` if your CSP forbids `'wasm-unsafe-eval'`, and the viewer falls back to JavaScript image decoders.
- **New `pdfDefaultOptions` flags**: `useWasm`, `enableAltText`, `enableAutoLinking`, `enableHighlightFloatingButton`.

**Bug fixes:**

- Fixed a crash when dragging thumbnails to reorder pages.
- Fixed `[(zoom)]` showing wrong percentages after SPA navigation.
- Fixed search highlights not appearing on the first page in Safari.
- Fixed worker and other assets failing to load when the app is served from a context path or uses a `<base href>`.

### Version 27

Version 27 updates to pdf.js 5.6.205 and introduces page management features.

**New for end users:**

- **Page management** (experimental): Users can select pages in the sidebar and copy, cut, delete, or export them as a new PDF. Undo/redo is supported. Enable with `[enableSplitMerge]="true"` or `pdfDefaultOptions.enableSplitMerge = true`.
- **Right-click to save images**: Users can right-click images in PDF documents to save them. Enable with `pdfDefaultOptions.imagesRightClickMinSize = 16`. Requires the text layer to be active (`[textLayer]="true"`).
- **Faster rendering**: WebGPU mesh shading improves rendering performance on supported hardware.
- **Better PDF support**: Improved decoding of JBIG2, CCITTFax (fax-format), and Brotli-compressed content.
- **Long button labels truncated**: Toolbar buttons with long translations (e.g., German, Dutch, Greek) now show an ellipsis instead of overflowing.

**New for developers:**

- New component input: `[enableSplitMerge]` — read at initialization time only. Changing it after the viewer has loaded requires destroying and recreating the component.
- New `pdfDefaultOptions`: `enableSplitMerge`, `enableWebGPU`, `imagesRightClickMinSize`.
- **Book mode cursor tools**: New `[showPageFlipButton]` input adds a third cursor tool mode alongside the existing hand tool and text selection tool. When active, dragging flips pages; the other two modes allow panning and text selection respectively. The button only appears in book mode.
- **`[enableFlipByDrag]`**: Controls whether dragging flips pages in book mode. When `true` (default), drag-to-flip is automatically disabled when zoomed in beyond the page-fit scale, allowing panning instead. Set to `false` to disable drag-to-flip entirely.
- **`[showPageCorners]`**: Controls the dog-ear fold animation on page corners in book mode (default: `true`).

**Bug fixes:**

- Fixed zoom two-way binding feedback loop when typing numeric values
- Fixed crash in bleeding-edge mode when `enableSplitMerge` is false (manageMenu null guard)

#### ❗ Breaking changes:

- **ES2022 target**: The TypeScript compilation target has been raised from `es5` to `es2022`. This aligns with Angular 19's own output level and the browser targets of the underlying pdf.js engine (Chrome 118+, Safari 15+, Firefox ESR). As a side effect, the compilation has become stricter. Basically, now it works the way it always should have worked, but even in my showcase it broke several pages. You may need to update your `tsconfig.json`.
- **Custom thumbnail CSS**: If you have custom CSS targeting `.thumbnailImage` in the sidebar, update it to target `.thumbnailImageContainer img` or `.thumbnailImageContainer`. The sidebar thumbnail DOM structure changed from `img.thumbnailImage` to `div.thumbnailImageContainer > img`.
- **Legacy thumbnail CSS removed**: `.thumbnailSelectionRing` and `.thumbnail.selected` styles have been removed. Modern pdf.js uses box-shadow for selection styling.
- **Sidebar DOM structure**: The sidebar now includes `#viewsManagerHeader` and `#viewsManagerStatus` elements. Custom sidebar implementations that manipulate the sidebar DOM may need adjustment.
- **Cursor tool button state**: The hand tool and select tool toolbar buttons now derive their toggle state from `cursortoolchanged` events after pdf.js initialization, instead of the `[(handTool)]` two-way binding. This only affects you if you programmatically set `[(handTool)]` after initialization and relied on the toolbar buttons updating without going through pdf.js — which is unlikely in practice.

### Version 26

**Breaking Change: Angular 19+ Required**

Version 26 updates to Angular 19 to address security concerns (and to support both signals and zone-less Angular). Angular 18 exited its LTS phase, and [CVE-2025-66035](https://nvd.nist.gov/vuln/detail/CVE-2025-66035) will not be fixed in Angular 17 or 18.

**Migration:**

- If using Angular 17 or 18, stay on version 25.6.4 or earlier
- To update your application to Angular 19: `ng update @angular/core@19 @angular/cli@19`

This version migrates to signals, allows for zone-less Angular, and updates to pdf.js 5.4.530. The latter is a major internal refactoring. I assume it's not the last major refactoring, so brace yourself for more breaking changes. There's hope: the breaking changes are about the internal DOM structure of the viewer. As long as you don't manipulate that, you're safe. Otherwise, brace yourself for CSS changes. Version 26 is hit by such changes. In particular, the sidebar and the thumbnails are affected.

**New features:**

- **Comment editor** (preview): Enable it with `pdfDefaultOptions.enableComment = true;` and `[showCommentEditor]="true"`. The base project, pdf.js, didn't activate it yet, so please consider it a preview. Right now, it works, but it's possible Mozilla's going to implement breaking changes over the next few months.
- **RTL reading direction**: New `[readingDirection]` input (`'auto'` | `'ltr'` | `'rtl'`). In RTL mode, spread pages display right-to-left, arrow key navigation is reversed, and horizontal/wrapped scroll modes display pages right-to-left.
- **Drawing events**: `drawingStarted` and `drawingStopped` annotation editor events fire when the user starts and stops actively drawing (ink/pencil) or highlighting.
- **Link annotation events**: `(linkAnnotationsAdded)` event fires after auto-detected links are injected into the annotation layer.
- **Lazy rendering in infinite-scroll mode**: Only visible pages are rendered, with on-demand rendering as the user scrolls. Previously, all pages were rendered upfront, causing severe performance issues with large documents.
- **Improved pinch zoom:** Version 26 brings back pinch zoom. In the previous version, it was mostly broken, especially on iOS. I'm told it still worked on Android, and my fix made it worse - but I'm also told it's acceptable. Be that as it may, it's not as good as it ought to be. I'm still working on it. Stay tuned.
- **Layout improvements:** I've fixed several layout glitches in the toolbar that have been annoying me for a long time.

**Stability improvements:**

- Fixed intermittent blank first page caused by pdf.js detaching the ArrayBuffer
- Fixed listener leaks on component destroy (AbortController-based cleanup)
- Fixed pinch-zoom drift in both normal and infinite-scroll modes
- Fixed page navigation in infinite-scroll mode (page number input, next/prev buttons)
- Fixed unsmooth page scrolling caused by the signals migration
- Fixed table of contents navigation in book mode
- Fixed Firefox print preview showing grey placeholders
- Only one popover can be open at a time

### Version 25

#### ❗ License change notice (and its reversal)

For a short time, the license had changed from Apache 2.0 to Apache 2.0 with Commons Clause, which allows free use, modification, and distribution while preventing commercial sale or paid services without permission.

But as it turned out, that license was more restrictive than I wanted it to be. So now the library is back to Apache 2.0.

#### ❗ Breaking changes:

- Version 25.5.0: If you omit the attribute `[page]` or `[zoom]` and the PDF viewer opens a PDF document for the second time, the PDF opens on the same page and with the same zoom setting it had before. Before version 25.5.0, the PDF would always open at page 1 and with `zoom = pdfDefaultOptions.defaultZoomValue` (which usually is `'auto'`). I think that's a mildly breaking change, so I raised the version number to 25.5.0.
- The default background color of PDF files has changed from `#E8E8EB` to `#FFFFFF`.
- Embedded JavaScript is now an opt-in feature. It's no longer enabled by default. You can enable it with three feature toggles:
  - `pdfDefaultOptions.enableScripting` - main toggle. Set it to true to allow execution of embedded JavaScript.
  - `pdfDefaultOptions.enableOpenActionJavaScript` - allows JavaScript that runs when opening a PDF file. Requires `pdfDefaultOptions.enableScripting = true`.
  - `pdfDefaultOptions.enableCatalogAAJavaScript` - allows JavaScript that runs when printing, saving, or closing a PDF file. Requires `pdfDefaultOptions.enableScripting = true`.

Security note: Embedded JavaScript in PDFs runs inside a sandboxed JavaScript interpreter (written in C and transpiled to JavaScript) and does not use functions like eval(). These measures reduce - but do not eliminate - potential security risks. For that reason, all related options are disabled by default, and enabling them is at your own risk. While these features can be useful, be aware that no software can guarantee complete protection against malicious content.
Read more about the [JavaScript sandbox here](https://attackanddefense.dev/firefox-internals/2021/10/14/implementing-form-filling-and-accessibility-in-the-firefox-pdf-viewer.html).

### Version 24

- Version 24.3.0 adds a dark mode. Thanks to Megan Truso for providing the pull request!
- Version 24.2.0 and above:
  - **Showcase Application Modernization**: The showcase application has been converted to standalone components, demonstrating modern Angular patterns and best practices for integration.
  - **Page Reordering Feature**: New `enablePageReordering` option allows users to reorder PDF pages by dragging thumbnails. Enable it with `pdfDefaultOptions.enablePageReordering = true;`.
  - **Translations of ngx-extended-pdf-viewer extensions**: I had my AI translate the labels of the buttons to 20 European languages. That's an experiment. If it works well, I'll add translations for all 112 languages supported by pdf.js. But let's start small - I don't speak non-European languages, which means I can't verify the AI generated the correct translations!

- Version 24.1.0 and above: Improved accessibility by showing a hover effect when the mouse is over a button and by adding a blue ring to the active element, thus restoring the implementation we used to have a long time ago. Thanks to Megan for contributing this pull request!

Version 24.0.0:

- Upgraded to `pdf.js 5.3`
- Minor breaking change: Every Acroform field with the same name is now updated by the two-way binding `[(formData)]`. In earlier versions, only the first field was changed. Kudos to Sebastien Fauvart for submitting this pull request!
- There's a new "signature editor". Disabled by default, you can opt in with `pdfDefaultOptions.enableSignatureEditor = true;`. Caveat: these signatures are not cryptographic PDF signatures. They're merely "stamp annotations".

### Version 23

- Popup dialog positioning via JavaScript
- Option to force JavaScript code reload
- Improved mobile stability (reduced canvas resolution)
- Ink editor API updated (breaking change)
- Dialog CSS selectors adjusted for theming

❗ Version 23 includes a CSS bug where search highlights may render text invisible. To work around this, add the following to your global `styles.css`:

```css
ngx-extended-pdf-viewer .textLayer .highlight.selected {
  opacity: 0.25;
}
```

Remove this workaround after updating to 24.0.0+.

---

## 🔧 Configuration & Events

- Full list of `[inputs]`, events, and CSS hooks:
  - 📘 [Attribute reference](https://pdfviewer.net/attributes)
  - 🧱 [Default options](https://pdfviewer.net/extended-pdf-viewer/default-options)

Use `NgxExtendedPdfViewerService` for:

- Starting/stopping search
- Scrolling to pages or coordinates
- Toggling layers
- Triggering print

---

## 🧪 Troubleshooting

The [troubleshooting page](https://pdfviewer.net/extended-pdf-viewer/troubleshooting) of the showcase collects the solutions to the most common problems: server configuration (MIME types for `.mjs` and `.ftl` files), the assets folder, an empty viewer, printing, missing buttons, and more.

If you're stuck on a feature, try cloning the showcase repository. It’s a clean and working example, and comparing it to your app often helps locate the issue. And if the showcase doesn’t work - you can blame me!

```bash
git clone https://github.com/stephanrauh/extended-pdf-viewer-showcase.git
cd extended-pdf-viewer-showcase
npm install
npm start
```

👉 [Open a ticket here](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues) if something’s broken.

---

## 🐞 Bug Reports & Feature Requests

We want to hear from you!

👉 File issues here: [GitHub Bug Tracker](https://github.com/stephanrauh/ngx-extended-pdf-viewer/issues)

If possible, include a code snippet or reproduction. Better yet - send a pull request!

---

## 🕰️ Need a Fix for an Older Version?

I understand, but... realistically, I can’t maintain old versions in my spare time. The architecture allows for it, but I simply don’t have the bandwidth - unless something critical breaks.

If you're desperate for a fix or a new feature, there’s one option: ask my employer. I work as an IT consultant, and they may be willing to sponsor time to work on ngx-extended-pdf-viewer during business hours.

---

## 💡 Alternatives

If this library doesn't fit your needs:

- [`ng2-pdf-viewer`](https://github.com/vadimdez/ng2-pdf-viewer): Minimal and lightweight
- [`ng2-pdfjs-viewer`](https://www.npmjs.com/package/ng2-pdfjs-viewer): iframe-based, supports multiple PDFs
- Native browser PDF viewer: Fast, but limited customization

---

## 🙌 Contributions Welcome

Your feedback matters!

- File a ticket to discuss your idea
- Submit a PR (core or showcase). [The how-to-build page](https://github.com/stephanrauh/ngx-extended-pdf-viewer/blob/main/projects/ngx-extended-pdf-viewer/how-to-build.md) has detailed instructions for you.
- Even complaints help improve the project!

Just keep it respectful - the ngx-extended-pdf-viewer community is a friendly place, and I want to keep it that way!

---

## 📜 License & Acknowledgments

- Apache 2.0 License.
- Based on Mozilla’s [pdf.js](https://github.com/mozilla/pdf.js) (also published under a friendly Apache 2.0 license)
- Icons from [MaterialDesignIcons.com](https://materialdesignicons.com/) and Google
- Thanks to all users, contributors, and bug reporters! You rock! Just counting the people contributing pull requests - that's already [several dozen developers](https://github.com/stephanrauh/ngx-extended-pdf-viewer/graphs/contributors)!

---
