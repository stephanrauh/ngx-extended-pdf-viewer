import { ChangeDetectorRef, EventEmitter, NgZone } from '@angular/core';
import { NgxFormSupport } from './ngx-form-support';
import { FormDataType } from './ngx-extended-pdf-viewer.component';
import { IPDFViewerApplication } from './options/pdf-viewer-application';

describe('NgxFormSupport', () => {
  let formSupport: NgxFormSupport;
  let mockNgZone: jest.Mocked<NgZone>;
  let mockCdr: jest.Mocked<ChangeDetectorRef>;
  let mockPDFViewerApplication: jest.Mocked<IPDFViewerApplication>;

  beforeEach(() => {
    // Create mocks for dependencies
    mockNgZone = {
      run: jest.fn()
    } as unknown as jest.Mocked<NgZone>;
    mockCdr = {
      detectChanges: jest.fn()
    } as unknown as jest.Mocked<ChangeDetectorRef>;
    mockPDFViewerApplication = {
      pdfDocument: {
        annotationStorage: {
          getAll: jest.fn()
        }
      }
    } as unknown as jest.Mocked<IPDFViewerApplication>;

    formSupport = new NgxFormSupport();
    formSupport.ngZone = mockNgZone;
    formSupport.cdr = mockCdr;
    
    // Mock the formDataChange EventEmitter
    formSupport.formDataChange = {
      emit: jest.fn()
    } as unknown as EventEmitter<FormDataType>;

    // Mock the NgZone.run to execute the callback immediately
    mockNgZone.run.mockImplementation((callback: Function) => callback());
  });

  describe('initialization', () => {
    it('should create an instance', () => {
      expect(formSupport).toBeTruthy();
    });

    it('should initialize with empty form data', () => {
      expect(formSupport.formData).toEqual({});
    });

    it('should initialize with empty initial form data', () => {
      expect(formSupport.initialFormDataStoredInThePDF).toEqual({});
    });

    it('should have formDataChange event emitter', () => {
      // The formDataChange is replaced by a mock in beforeEach, so test a fresh instance
      const freshFormSupport = new NgxFormSupport();
      expect(freshFormSupport.formDataChange).toBeInstanceOf(EventEmitter);
    });
  });

  describe('reset()', () => {
    it('should reset form data and field mappings', () => {
      // Setup some data
      formSupport.formData = { 'field1': 'value1' };
      (formSupport as any).formIdToFullFieldName = { 'id1': 'field1' };

      formSupport.reset();

      expect(formSupport.formData).toEqual({});
      expect((formSupport as any).formIdToFullFieldName).toEqual({});
    });
  });

  describe('registerFormSupportWithPdfjs()', () => {
    it('should register global functions and store PDFViewerApplication', () => {
      formSupport.registerFormSupportWithPdfjs(mockPDFViewerApplication);

      expect((formSupport as any).PDFViewerApplication).toBe(mockPDFViewerApplication);
      expect((globalThis as any).getFormValueFromAngular).toBeDefined();
      expect((globalThis as any).updateAngularFormValue).toBeDefined();
      expect((globalThis as any).registerAcroformField).toBeDefined();
      expect((globalThis as any).registerXFAField).toBeDefined();
    });

    it("gives every viewer's link service the hooks of that viewer (#3306)", () => {
      // the link service exists only after pdf.js has initialized
      const first = {} as any;
      const second = {} as any;
      const secondFormSupport = new NgxFormSupport();
      formSupport.registerFormSupportWithPdfjs(first);
      secondFormSupport.registerFormSupportWithPdfjs(second);
      first.pdfLinkService = {};
      second.pdfLinkService = {};
      formSupport.attachToLinkService();
      secondFormSupport.attachToLinkService();
      const updateFirst = jest.spyOn(formSupport as any, 'updateAngularFormValueCalledByPdfjs').mockImplementation(() => {});
      const updateSecond = jest.spyOn(secondFormSupport as any, 'updateAngularFormValueCalledByPdfjs').mockImplementation(() => {});

      first.pdfLinkService.ngxFormSupport.updateAngularFormValue('12R', { value: 'x' });

      expect(updateFirst).toHaveBeenCalledWith('12R', { value: 'x' });
      expect(updateSecond).not.toHaveBeenCalled();
    });

    it("doesn't write its hooks into the link service of a destroyed viewer that reused the module (#3320)", () => {
      // the pooled module still holds the previous viewer's link service until pdf.js has initialized
      const staleLinkService = {} as any;
      const app = { pdfLinkService: staleLinkService } as any;

      formSupport.registerFormSupportWithPdfjs(app);

      expect(staleLinkService.ngxFormSupport).toBeUndefined();
    });
  });

  describe('detachFromLinkService()', () => {
    it('removes its hooks from the link service, so the destroyed viewer can be garbage collected (#3320)', () => {
      const app = {} as any;
      formSupport.registerFormSupportWithPdfjs(app);
      app.pdfLinkService = {};
      formSupport.attachToLinkService();
      expect(app.pdfLinkService.ngxFormSupport).toBeDefined();

      formSupport.detachFromLinkService();

      expect('ngxFormSupport' in app.pdfLinkService).toBe(false);
    });

    it('leaves the hooks of another viewer alone', () => {
      const app = {} as any;
      formSupport.registerFormSupportWithPdfjs(app);
      app.pdfLinkService = {};
      const otherHooks = {};
      app.pdfLinkService.ngxFormSupport = otherHooks;

      formSupport.detachFromLinkService();

      expect(app.pdfLinkService.ngxFormSupport).toBe(otherHooks);
    });
  });

  describe('registerAcroformField()', () => {
    let mockElement: jest.Mocked<HTMLInputElement>;

    beforeEach(() => {
      mockElement = {
        setAttribute: jest.fn(),
        name: 'testField',
        type: 'text'
      } as unknown as jest.Mocked<HTMLInputElement>;
    });

    it('should register a text input field', () => {
      (formSupport as any).registerAcroformField(
        'field1',
        mockElement,
        'initial value',
        '',
        'initial value from PDF'
      );

      expect((formSupport as any).formIdToField['field1']).toBe(mockElement);
      expect((formSupport as any).formIdToFullFieldName['field1']).toBe('testField');
      expect(formSupport.formData['testField']).toBe('initial value');
      expect(formSupport.initialFormDataStoredInThePDF['testField']).toBe('initial value from PDF');
    });

    it('should register a radio button field', () => {
      const radioElement = document.createElement('input');
      radioElement.type = 'radio';
      radioElement.name = 'radioGroup';
      jest.spyOn(radioElement, 'setAttribute');

      (formSupport as any).registerAcroformField(
        'radio1',
        radioElement,
        true,
        'option1',
        'option1'
      );

      expect((formSupport as any).formIdToFullFieldName['radio1']).toBe('radioGroup');
      expect(formSupport.formData['radioGroup']).toBe('option1');
      expect(formSupport.initialFormDataStoredInThePDF['radioGroup']).toBe('option1');
      expect(radioElement.setAttribute).toHaveBeenCalledWith('exportValue', 'option1');
      expect((formSupport as any).radioButtons['radioGroup']).toContain(radioElement);
    });

    it('should register a select field', () => {
      const selectElement = {
        name: 'selectField',
        options: { selectedIndex: 0, 0: { value: 'option1' } },
        multiple: false
      } as unknown as jest.Mocked<HTMLSelectElement>;

      jest.spyOn(formSupport as any, 'getValueOfASelectField').mockReturnValue('option1');

      (formSupport as any).registerAcroformField(
        'select1',
        selectElement,
        'option1',
        '',
        'option1'
      );

      expect((formSupport as any).formIdToField['select1']).toBe(selectElement);
      expect((formSupport as any).formIdToFullFieldName['select1']).toBe('selectField');
      expect(formSupport.formData['selectField']).toBe('option1');
    });
  });

  describe('getValueOfASelectField()', () => {
    it('should return selected value for single select', () => {
      const selectElement = {
        options: {
          selectedIndex: 1,
          1: { value: 'option2' }
        },
        multiple: false
      } as any as HTMLSelectElement;

      const result = (formSupport as any).getValueOfASelectField(selectElement);
      expect(result).toBe('option2');
    });

    it('should return null for single select with no selection', () => {
      const selectElement = {
        options: { selectedIndex: -1 },
        multiple: false
      } as any as HTMLSelectElement;

      const result = (formSupport as any).getValueOfASelectField(selectElement);
      expect(result).toBeNull();
    });

    it('should return array of selected values for multiple select', () => {
      const mockOptions = [
        { selected: true, value: 'option1' },
        { selected: false, value: 'option2' },
        { selected: true, value: 'option3' }
      ];

      const selectElement = {
        options: mockOptions,
        multiple: true
      } as any as HTMLSelectElement;

      // Mock Array.from to return filtered results
      jest.spyOn(Array, 'from').mockReturnValue([
        { value: 'option1' },
        { value: 'option3' }
      ]);

      const result = (formSupport as any).getValueOfASelectField(selectElement);
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('updateAngularFormValueCalledByPdfjs()', () => {
    beforeEach(() => {
      formSupport.formData = {};
      (formSupport as any).formIdToFullFieldName = { 'field1': 'testField' };
      (formSupport as any).formIdToField = {
        'field1': { name: 'testField', type: 'text' } as unknown as jest.Mocked<HTMLInputElement>
      };
    });

    it('should ignore formattedValue-only updates', () => {
      jest.spyOn(formSupport.formDataChange, 'emit');

      (formSupport as any).updateAngularFormValueCalledByPdfjs('field1', {
        formattedValue: 'formatted',
        value: undefined
      });

      expect(formSupport.formDataChange.emit).not.toHaveBeenCalled();
      expect(mockNgZone.run).not.toHaveBeenCalled();
    });

    it('should process value updates', () => {
      jest.spyOn(formSupport.formDataChange, 'emit');
      jest.spyOn(formSupport as any, 'doUpdateAngularFormValue').mockReturnValue(true);

      (formSupport as any).updateAngularFormValueCalledByPdfjs('field1', {
        value: 'new value'
      });

      expect((formSupport as any).doUpdateAngularFormValue).toHaveBeenCalled();
      expect(mockNgZone.run).toHaveBeenCalled();
      expect(formSupport.formDataChange.emit).toHaveBeenCalledWith(formSupport.formData);
      expect(mockCdr.detectChanges).toHaveBeenCalled();
    });

    it('should handle XFA field updates', () => {
      const xfaElement = {
        getAttribute: jest.fn().mockReturnValue('testXfaName'),
        name: 'xfaField'
      } as unknown as jest.Mocked<HTMLInputElement>;
      
      formSupport.formData = { 'testXfaName': 'existing value' };
      jest.spyOn(formSupport as any, 'findXFAName').mockReturnValue('testXfaName');
      jest.spyOn(formSupport as any, 'findFullXFAName').mockReturnValue('full.testXfaName');
      jest.spyOn(formSupport as any, 'doUpdateAngularFormValue').mockReturnValue(true);
      jest.spyOn(formSupport.formDataChange, 'emit');

      (formSupport as any).updateAngularFormValueCalledByPdfjs(xfaElement, {
        value: 'new xfa value'
      });

      expect(mockNgZone.run).toHaveBeenCalled();
      expect(formSupport.formDataChange.emit).toHaveBeenCalled();
    });

    it('should log error for unknown field', () => {
      jest.spyOn(console, 'error').mockImplementation();
      
      (formSupport as any).updateAngularFormValueCalledByPdfjs('unknownField', {
        value: 'some value'
      });

      expect(console.error).toHaveBeenCalledWith("Couldn't find the field with the name unknownField");
    });
  });

  describe('doUpdateAngularFormValue()', () => {
    let mockField: jest.Mocked<HTMLInputElement>;

    beforeEach(() => {
      mockField = {
        getAttribute: jest.fn(),
        type: 'text'
      } as unknown as jest.Mocked<HTMLInputElement>;
      formSupport.formData = {};
    });

    it('should update text field value', () => {
      const result = (formSupport as any).doUpdateAngularFormValue(
        mockField,
        { value: 'new text value' },
        'textField'
      );

      expect(formSupport.formData['textField']).toBe('new text value');
      expect(result).toBe(true);
    });

    it('should handle checkbox field with export value', () => {
      const checkboxField = document.createElement('input');
      checkboxField.type = 'checkbox';
      checkboxField.setAttribute('exportvalue', 'exportValue123');

      const result = (formSupport as any).doUpdateAngularFormValue(
        checkboxField,
        { value: 'true' },
        'checkboxField'
      );

      expect(formSupport.formData['checkboxField']).toBe('exportValue123');
      expect(result).toBe(true);
    });

    it('should handle unchecked checkbox', () => {
      const checkboxField = document.createElement('input');
      checkboxField.type = 'checkbox';
      checkboxField.setAttribute('exportvalue', 'exportValue123');

      const result = (formSupport as any).doUpdateAngularFormValue(
        checkboxField,
        { value: '' },
        'checkboxField'
      );

      expect(formSupport.formData['checkboxField']).toBe(false);
      expect(result).toBe(true);
    });

    it('should handle radio button selection', () => {
      const radioField = document.createElement('input');
      radioField.type = 'radio';
      radioField.setAttribute('exportvalue', 'radioOption1');

      const result = (formSupport as any).doUpdateAngularFormValue(
        radioField,
        { value: 'true' },
        'radioGroup'
      );

      expect(formSupport.formData['radioGroup']).toBe('radioOption1');
      expect(result).toBe(true);
    });

    it('should not update if value is the same', () => {
      formSupport.formData['textField'] = 'existing value';

      const result = (formSupport as any).doUpdateAngularFormValue(
        mockField,
        { value: 'existing value' },
        'textField'
      );

      expect(result).toBe(false);
    });

    it('should handle null/undefined values with empty string fallback', () => {
      const result = (formSupport as any).doUpdateAngularFormValue(
        mockField,
        { value: null },
        'textField'
      );

      expect(formSupport.formData['textField']).toBe('');
      expect(result).toBe(true);
    });
  });

  describe('updateFormFieldsInPdfCalledByNgOnChanges()', () => {
    beforeEach(() => {
      (formSupport as any).PDFViewerApplication = mockPDFViewerApplication;
      formSupport.formData = { 'field1': 'newValue', 'field2': 'value2' };
    });

    it('should exit early if PDF document is not ready', () => {
      (formSupport as any).PDFViewerApplication = null;
      jest.spyOn(formSupport as any, 'setFieldValueAndUpdateAnnotationStorage');

      formSupport.updateFormFieldsInPdfCalledByNgOnChanges({});

      expect((formSupport as any).setFieldValueAndUpdateAnnotationStorage).not.toHaveBeenCalled();
    });

    it('should update changed fields', () => {
      jest.spyOn(formSupport as any, 'setFieldValueAndUpdateAnnotationStorage');
      const previousData = { 'field1': 'oldValue', 'field2': 'value2' };

      formSupport.updateFormFieldsInPdfCalledByNgOnChanges(previousData);

      expect((formSupport as any).setFieldValueAndUpdateAnnotationStorage).toHaveBeenCalledWith('field1', 'newValue');
      expect((formSupport as any).setFieldValueAndUpdateAnnotationStorage).not.toHaveBeenCalledWith('field2', expect.any(String));
    });

    it('should clear removed fields', () => {
      jest.spyOn(formSupport as any, 'setFieldValueAndUpdateAnnotationStorage');
      const previousData = { 'field1': 'newValue', 'field2': 'value2', 'field3': 'removedValue' };

      formSupport.updateFormFieldsInPdfCalledByNgOnChanges(previousData);

      expect((formSupport as any).setFieldValueAndUpdateAnnotationStorage).toHaveBeenCalledWith('field3', null);
    });
  });

  describe('XFA field handling', () => {
    let mockXfaElement: jest.Mocked<HTMLInputElement>;

    beforeEach(() => {
      mockXfaElement = {
        getAttribute: jest.fn(),
        parentElement: null
      } as unknown as jest.Mocked<HTMLInputElement>;
    });

    it('should find XFA name by traversing parent elements', () => {
      const parentWithXfa = {
        getAttribute: jest.fn().mockImplementation((attr: string) => 
          attr === 'xfaname' ? 'foundXfaName' : null
        )
      } as unknown as jest.Mocked<HTMLElement>;
      
      (mockXfaElement as any).parentElement = parentWithXfa;

      const result = (formSupport as any).findXFAName(mockXfaElement);
      expect(result).toBe('foundXfaName');
    });

    it('should build full XFA name path', () => {
      // Use real DOM elements since findFullXFAName checks instanceof HTMLElement
      // Attach to document.body so that grandParent has a parentElement (body)
      const grandParent = document.createElement('div');
      grandParent.setAttribute('xfaname', 'root');
      const parent = document.createElement('div');
      parent.setAttribute('xfaname', 'parent');
      const element = document.createElement('div');
      element.setAttribute('xfaname', 'field');

      document.body.appendChild(grandParent);
      grandParent.appendChild(parent);
      parent.appendChild(element);

      const result = (formSupport as any).findFullXFAName(element);
      expect(result).toBe('root.parent.field');

      // Clean up
      grandParent.remove();
    });
  });

  describe('XFA forms as pdf.js renders them', () => {
    /** <div xfaname="form1"><div xfaname="choices"> ... </div></div>, attached to the document */
    let choices: HTMLElement;

    beforeEach(() => {
      const form = document.createElement('div');
      form.setAttribute('xfaname', 'form1');
      choices = document.createElement('div');
      choices.setAttribute('xfaname', 'choices');
      form.appendChild(choices);
      document.body.appendChild(form);
    });

    afterEach(() => document.body.replaceChildren());

    function field(name: string, html: HTMLElement): HTMLElement {
      const wrapper = document.createElement('div');
      wrapper.setAttribute('xfaname', name);
      wrapper.appendChild(html);
      return wrapper;
    }

    it('should name a group of radio buttons after the group, not after its subform', () => {
      const group = document.createElement('div');
      group.setAttribute('xfaname', 'ContactBy');
      choices.appendChild(group);
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.setAttribute('fieldid', 'r1');
      group.appendChild(field('Phone', radio));

      (formSupport as any).registerXFAField(radio, { value: 'phone' }, 'email');

      expect(formSupport.formData['form1.choices.ContactBy']).toBe('phone');
      expect(formSupport.formData['form1.choices']).toBeUndefined();
    });

    it('should update both the short and the full field name', () => {
      const select = document.createElement('select');
      select.setAttribute('fieldid', 's1');
      choices.appendChild(field('Language', select));
      formSupport.formData = { Language: 'fr', 'form1.choices.Language': 'fr' };

      (formSupport as any).updateAngularFormValueCalledByPdfjs(select, { value: 'de' });

      expect(formSupport.formData['Language']).toBe('de');
      expect(formSupport.formData['form1.choices.Language']).toBe('de');
    });

    it('should report all choices of a list with several choices', () => {
      const select = document.createElement('select');
      select.multiple = true;
      choices.appendChild(field('Topics', select));
      formSupport.formData = { 'form1.choices.Topics': ['news'] };

      (formSupport as any).updateAngularFormValueCalledByPdfjs(select, { value: ['releases', 'events'] });

      expect(formSupport.formData['form1.choices.Topics']).toEqual(['releases', 'events']);
      expect(formSupport.formDataChange.emit).toHaveBeenCalledTimes(1);
      // the same choices again: no change
      (formSupport as any).updateAngularFormValueCalledByPdfjs(select, { value: ['releases', 'events'] });
      expect(formSupport.formDataChange.emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('radio button group handling', () => {
    beforeEach(() => {
      (formSupport as any).radioButtons = {
        'group1': [
          { getAttribute: jest.fn(), checked: false } as unknown as jest.Mocked<HTMLInputElement>,
          { getAttribute: jest.fn(), checked: false } as unknown as jest.Mocked<HTMLInputElement>
        ]
      };
    });

    it('should find radio button group by exact name match', () => {
      const result = (formSupport as any).findRadioButtonGroup('group1');
      expect(result).toBe((formSupport as any).radioButtons['group1']);
    });

    it('should find radio button group by ending match', () => {
      (formSupport as any).radioButtons['parent.group1'] = (formSupport as any).radioButtons['group1'];
      
      const result = (formSupport as any).findRadioButtonGroup('group1');
      expect(result).toBeDefined();
    });

    it('should return null for non-existent group', () => {
      const result = (formSupport as any).findRadioButtonGroup('nonExistentGroup');
      expect(result).toBeNull();
    });
  });

  describe('form field operations', () => {
    beforeEach(() => {
      (formSupport as any).formIdToFullFieldName = {
        'id1': 'field1',
        'id2': 'field1', // Multiple IDs can map to same field
        'id3': 'parent.field2'
      };
      (formSupport as any).formIdToField = {
        'id1': { dispatchEvent: jest.fn(), value: '' } as unknown as jest.Mocked<HTMLInputElement>,
        'id2': { dispatchEvent: jest.fn(), value: '' } as unknown as jest.Mocked<HTMLInputElement>,
        'id3': { dispatchEvent: jest.fn(), value: '' } as unknown as jest.Mocked<HTMLInputElement>
      };
    });

    it('should find form IDs by field name', () => {
      const result = (formSupport as any).findFormIdsFromFieldName('field1');
      expect(result).toEqual(['id1', 'id2']);
    });

    it('should find form IDs by partial field name', () => {
      const result = (formSupport as any).findFormIdsFromFieldName('field2');
      expect(result).toEqual(['id3']);
    });

    it('should return undefined for unknown field name', () => {
      jest.spyOn(console, 'log').mockImplementation();
      const result = (formSupport as any).findFormIdsFromFieldName('unknownField');
      expect(result).toBeUndefined();
      expect(console.log).toHaveBeenCalledWith("Couldn't find the field unknownField");
    });

    it('should set field value and dispatch update event', () => {
      jest.spyOn(formSupport as any, 'findFormIdsFromFieldName').mockReturnValue(['id1']);
      const mockField = (formSupport as any).formIdToField['id1'];

      (formSupport as any).setFieldValueAndUpdateAnnotationStorage('field1', 'new value');

      expect(mockField.value).toBe('new value');
      expect(mockField.dispatchEvent).toHaveBeenCalled();
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle empty form data during update', () => {
      formSupport.formData = null as any;
      
      (formSupport as any).updateAngularFormValueCalledByPdfjs('field1', { value: 'test' });
      
      expect(formSupport.formData).toEqual({});
    });

    it('should handle malformed XFA elements gracefully', () => {
      const malformedElement = { getAttribute: null } as any;
      
      expect(() => {
        (formSupport as any).findXFAName(malformedElement);
      }).toThrow();
    });

    it('should handle select field population with array values', () => {
      const selectElement = {
        multiple: true,
        options: {
          length: 3,
          item: jest.fn()
            .mockReturnValueOnce({ value: 'option1', selected: false })
            .mockReturnValueOnce({ value: 'option2', selected: false })
            .mockReturnValueOnce({ value: 'option3', selected: false })
        }
      } as unknown as jest.Mocked<HTMLSelectElement>;

      (formSupport as any).populateSelectField(selectElement, ['option1', 'option3']);

      expect(selectElement.options.item).toHaveBeenCalledTimes(3);
    });
  });

  describe('form data change emission', () => {
    it('should emit form data changes when value updates occur', () => {
      jest.spyOn(formSupport.formDataChange, 'emit');
      jest.spyOn(formSupport as any, 'doUpdateAngularFormValue').mockReturnValue(true);
      
      (formSupport as any).formIdToFullFieldName = { 'field1': 'testField' };
      (formSupport as any).formIdToField = {
        'field1': { name: 'testField' } as unknown as jest.Mocked<HTMLInputElement>
      };

      (formSupport as any).updateAngularFormValueCalledByPdfjs('field1', { value: 'test' });

      expect(formSupport.formDataChange.emit).toHaveBeenCalledWith(formSupport.formData);
    });

    it('should not emit when no changes occur', () => {
      jest.spyOn(formSupport.formDataChange, 'emit');
      jest.spyOn(formSupport as any, 'doUpdateAngularFormValue').mockReturnValue(false);
      
      (formSupport as any).formIdToFullFieldName = { 'field1': 'testField' };
      (formSupport as any).formIdToField = {
        'field1': { name: 'testField' } as unknown as jest.Mocked<HTMLInputElement>
      };

      (formSupport as any).updateAngularFormValueCalledByPdfjs('field1', { value: 'test' });

      expect(formSupport.formDataChange.emit).not.toHaveBeenCalled();
    });
  });
});