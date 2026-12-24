// Settings → Home Banner. PDF 6.11 Content Management — "maintain selected
// promotional text or banners".
//
// One record, so no CrudPage: that is a table engine, and there is no table
// here. One form, one preview beside it, Save and Reset. The client asked for
// one banner and no slider (02-12-2026), so the API offers no way to make a
// second and neither does this.
//
// The search bar under the banner on the website is **not** editable — it is
// driven by the live categories and services, and the client asked for it to
// stay as it is.

import { Fragment, useCallback, useEffect, useState } from 'react';
import { Card, CardBody, Col, Container, Form, Row } from 'reactstrap';
import { toast } from 'react-toastify';
import { Breadcrumbs, Btn } from '../../AbstractElements';
import BannerForm from './BannerForm';
import BannerImage from './BannerImage';
import BannerPreview from './BannerPreview';
import { focusFirstError, mapSaveError } from '../Common/fieldErrors';
import {
  BANNER_FIELDS,
  validateAll,
  type BannerFieldName,
} from './banner.fields';
import {
  cmsApi,
  toBannerForm,
  type HomeBanner as Banner,
  type HomeBannerForm,
} from '../../Services/cms.api';

const HomeBannerScreen = () => {
  const [banner, setBanner] = useState<Banner | null>(null);
  const [form, setForm] = useState<HomeBannerForm | null>(null);
  const [errors, setErrors] = useState<Partial<Record<BannerFieldName, string>>>({});
  const [saving, setSaving] = useState(false);

  const adopt = useCallback((next: Banner) => {
    setBanner(next);
    setForm(toBannerForm(next));
    setErrors({});
  }, []);

  useEffect(() => {
    void (async () => {
      const result = await cmsApi.homeBanner.get();
      if (result.ok) adopt(result.data);
      else toast.error(result.error.message);
    })();
  }, [adopt]);

  const change = (name: BannerFieldName, value: string) => {
    setForm((current) => (current ? { ...current, [name]: value } : current));
    // Clear as they type; the full check runs again on Save.
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const blur = (name: BannerFieldName, message: string | null) =>
    setErrors((current) => ({ ...current, [name]: message ?? undefined }));

  /**
   * Save. The client's rule: name the field that is wrong, and take the
   * administrator to it — a form that only reddens a box they cannot see is
   * a form that looks broken.
   */
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form) return;

    const found = validateAll(form);
    setErrors(found);

    const first = Object.keys(found)[0] as BannerFieldName | undefined;
    if (first) {
      toast.error(found[first]);
      const input = document.getElementById(first);
      input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (input as HTMLInputElement | null)?.focus({ preventScroll: true });
      return;
    }

    setSaving(true);
    const result = await cmsApi.homeBanner.save({
      ...form,
      reviewStars: Number(form.reviewStars),
    });
    setSaving(false);

    if (!result.ok) {
      const refused = mapSaveError(result.error, BANNER_FIELDS);
      setErrors(refused.errors);
      toast.error(
        Object.values(refused.errors)[0] ?? refused.other ?? 'Something went wrong',
      );
      requestAnimationFrame(() => focusFirstError(refused.errors, BANNER_FIELDS));
      return;
    }
    adopt(result.data);
    toast.success('Banner saved');
  };

  const reset = async () => {
    setSaving(true);
    const result = await cmsApi.homeBanner.reset();
    setSaving(false);

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    adopt(result.data);
    toast.success('Banner reset to the default copy');
  };

  return (
    <Fragment>
      <Breadcrumbs mainTitle='Home Banner' parent='Settings' title='Home Banner' />
      <Container fluid={true}>
        {form && banner ? (
          <Form onSubmit={save}>
            <Row>
              <Col xl='7'>
                <Card>
                  <CardBody>
                    <BannerImage imageUrl={banner.imageUrl} onSaved={adopt} />
                    <BannerForm
                      form={form}
                      errors={errors}
                      onChange={change}
                      onBlur={blur}
                    />

                    <div className='hf-banner-actions'>
                      <div className='form-check form-switch'>
                        <input
                          className='form-check-input'
                          type='checkbox'
                          id='isActive'
                          checked={form.isActive}
                          onChange={(e) =>
                            setForm((c) => (c ? { ...c, isActive: e.target.checked } : c))
                          }
                        />
                        <label className='form-check-label' htmlFor='isActive'>
                          Show this banner on the website
                        </label>
                      </div>

                      <div className='d-flex gap-2'>
                        <Btn
                          attrBtn={{ color: 'primary', type: 'submit', disabled: saving }}>
                          {saving ? 'Saving…' : 'Save'}
                        </Btn>
                        <Btn
                          attrBtn={{
                            color: 'light',
                            type: 'button',
                            disabled: saving,
                            onClick: () => void reset(),
                          }}>
                          Reset to default
                        </Btn>
                      </div>
                    </div>

                    <p className='hf-banner-stamp'>
                      Last updated {banner.updatedAt}
                      {banner.updatedByName ? ` by ${banner.updatedByName}` : ''}
                    </p>
                  </CardBody>
                </Card>
              </Col>

              <Col xl='5'>
                <Card className='hf-banner-preview-card'>
                  <CardBody>
                    <h6>Preview</h6>
                    <p className='hf-banner-hint'>
                      How the banner reads on the website. The search bar below it
                      is not editable.
                    </p>
                    <BannerPreview form={form} imageUrl={banner.imageUrl} />
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </Form>
        ) : (
          <Card>
            <CardBody>Loading…</CardBody>
          </Card>
        )}
      </Container>
    </Fragment>
  );
};

export default HomeBannerScreen;
