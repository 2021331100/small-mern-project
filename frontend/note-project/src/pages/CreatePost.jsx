import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const CreatePost = () => {
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (formData.get('image').size > MAX_IMAGE_BYTES) {
      setError('The image must be smaller than 4 MB.');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      await api.post('/create-post', formData);
      navigate('/feed');
    } catch (requestError) {
      setError(errorMessage(requestError));
      setIsSaving(false);
    }
  };

  return (
    <section className="create-post-section">
      <h1>Create Post</h1>
      <form className="create-post-form" onSubmit={handleSubmit}>
        <label>
          Image
          <input type="file" name="image" accept="image/jpeg,image/png,image/gif,image/webp" required />
        </label>
        <label>
          Caption
          <input type="text" name="caption" maxLength={500} required />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" disabled={isSaving}>{isSaving ? 'Uploading…' : 'Create Post'}</button>
      </form>
    </section>
  );
};

export default CreatePost;
