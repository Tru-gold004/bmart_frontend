// export const BASE_URL = "http://localhost:5000/api/auth";
// export const IMAGE_URL = "http://localhost:5000";

export const BASE_URL = "https://bmart-backend-eight.vercel.app/api/auth";
export const IMAGE_URL = "https://bmart-backend-eight.vercel.app";

const ApiUrl = {
  REGISTER_USERS: `${BASE_URL}/register`,
  LOGIN_USERS: `${BASE_URL}/login`,
  SHOP_PROFILE: `${BASE_URL}/shop`,
  PRODUCTS: `${BASE_URL}/products`,
    MARKETPLACE_PRODUCTS: `${BASE_URL}/products/marketplace`,
};

export default ApiUrl;
