// The banner's text fields. Draws `banner.fields.ts`, nothing of its own.
//
// Validation is the client's standing rule (19 Nov 2026): a compulsory field
// is starred, an empty one says *which* field by name, and the first offender
// is scrolled to and focused rather than left for the administrator to hunt.
// The same check runs again on the API, so a stale tab cannot slip past it.

import { Col, FormGroup, Input, Label, Row } from 'reactstrap';
import {
  BANNER_SECTIONS,
  validateField,
  type BannerField,
  type BannerFieldName,
} from './banner.fields';
import type { HomeBannerForm } from '../../Services/cms.api';

export interface BannerFormProps {
  form: HomeBannerForm;
  errors: Partial<Record<BannerFieldName, string>>;
  onChange: (name: BannerFieldName, value: string) => void;
  onBlur: (name: BannerFieldName, message: string | null) => void;
}

const BannerForm = ({ form, errors, onChange, onBlur }: BannerFormProps) => {
  const render = (field: BannerField) => {
    const value = String(form[field.name] ?? '');
    const error = errors[field.name];
    const left = field.max - value.length;

    return (
      <Col md={field.wide ? '12' : '6'} key={field.name}>
        <FormGroup>
          <Label for={field.name}>
            {field.label}
            {field.required ? <span className='hf-required'> *</span> : null}
          </Label>
          <Input
            id={field.name}
            type={field.type === 'textarea' ? 'textarea' : field.type ?? 'text'}
            rows={field.type === 'textarea' ? 3 : undefined}
            // A number field's `max` is a ceiling, a text field's is a length.
            max={field.type === 'number' ? field.max : undefined}
            min={field.type === 'number' ? 1 : undefined}
            maxLength={field.type === 'number' ? undefined : field.max}
            placeholder={field.placeholder}
            value={value}
            invalid={Boolean(error)}
            onChange={(e) => onChange(field.name, e.target.value)}
            onBlur={(e) => onBlur(field.name, validateField(field, e.target.value))}
          />
          {error ? (
            <div className='invalid-feedback d-block'>{error}</div>
          ) : (
            <div className='hf-banner-help'>
              {field.help}
              {field.type === 'number' ? null : (
                <span className='hf-banner-count'>{left} left</span>
              )}
            </div>
          )}
        </FormGroup>
      </Col>
    );
  };

  return (
    <>
      {BANNER_SECTIONS.map((section) => (
        <div className='hf-banner-section' key={section.title}>
          <h6>{section.title}</h6>
          {section.hint ? <p className='hf-banner-hint'>{section.hint}</p> : null}
          <Row>{section.fields.map(render)}</Row>
        </div>
      ))}
    </>
  );
};

export default BannerForm;
