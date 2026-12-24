import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { focusFirstError, mapSaveError } from './fieldErrors';
import type { ErrorField, FieldErrors, SaveError } from './fieldErrors';

/**
 * The messages under a form's fields. `values` is the form as it stands: a
 * message is about the value that was refused, so it goes when that changes.
 */
export function useFieldErrors(
  fields: ErrorField[],
  values: Record<string, unknown>,
) {
  const [refused, setRefused] = useState<{
    errors: FieldErrors;
    values: Record<string, unknown>;
    fields: ErrorField[];
  } | null>(null);

  // Once the messages are drawn, so the scroll is to where the field ends up.
  useEffect(() => {
    if (refused) focusFirstError(refused.errors, refused.fields);
  }, [refused]);

  const errorOf = (name: string): string | undefined =>
    refused && refused.values[name] === values[name]
      ? refused.errors[name]
      : undefined;

  /** Marks the fields, says so in one short toast, and goes to the first. */
  const show = (errors: FieldErrors) => {
    setRefused({ errors, values, fields });
    toast.error(
      Object.keys(errors).length > 1
        ? 'Please check the marked fields'
        : 'Please check the marked field',
    );
  };

  /** A failed save: under its fields where it names any, else the toast says it. */
  const fail = (error: SaveError | undefined) => {
    const { errors, other } = mapSaveError(error, fields);
    if (Object.keys(errors).length) show(errors);
    else toast.error(other ?? 'Something went wrong');
  };

  return { errorOf, show, fail, reset: () => setRefused(null) };
}
