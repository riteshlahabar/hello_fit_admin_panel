/** The message under a refused field. Nothing when there is none. */
const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <div className='invalid-feedback d-block text-danger' role='alert'>
      {message}
    </div>
  ) : null;

export default FieldError;
