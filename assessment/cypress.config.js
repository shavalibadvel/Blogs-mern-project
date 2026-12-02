
const { defineConfig } = require("cypress");
require("dotenv").config();

module.exports = defineConfig({
  e2e: {
    baseUrl: "https://frontend-kappa-brown-29.vercel.app",
    setupNodeEvents(on, config) {
      config.env = config.env || {};
      config.env.frontendUrl = "https://frontend-kappa-brown-29.vercel.app";
      config.env.backendUrl = "https://blogs-mern-backend-rfl7.onrender.com";
      return config;
    },
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,
    viewportWidth: 1280,
    viewportHeight: 800,
    chromeWebSecurity: false,
  },
});
