// The backend address for stores and bags, and the login token we send with each request
export const API = 'http://localhost:3000/api';

export const getHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: 'Bearer ' + localStorage.getItem('token'), // proves we are logged in
});