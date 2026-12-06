export const createEmptyUser = () => ({
  id: null,
  name: '',
  email: '',
  role: 'Guest',
  created_at: ''
});

export const createEmptyItem = () => ({
  id: null,
  user_id: null,
  title: '',
  category: 'Кофты',
  price: '',
  description: '',
  author_name: '',
  created_at: ''
});

export const createLoginForm = () => ({
  email: '',
  password: ''
});

export const createRegisterForm = () => ({
  name: '',
  email: '',
  password: '',
  confirmPassword: ''
});

export const createItemForm = (item = null) => ({
  title: item ? item.title : '',
  category: item ? item.category : 'Кофты',
  price: item ? String(item.price) : '',
  description: item ? item.description : ''
});
