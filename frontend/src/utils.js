// en-IN gives "14/4/2025" and "14/4/2025, 6:43:36 pm", matching the reference screens.
export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN') : '';

export const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString('en-IN') : '';

export const excerpt = (text = '', length = 100) => `${text.slice(0, length)}...`;
