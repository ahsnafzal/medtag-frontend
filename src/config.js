const config = {
  seo: {
    title: "MAD-AI",
    description: "",
    url: "",
    image: "",
    site_name: "MAD-AI",
    twitter: {
      handle: "@handle",
      cardType: "summary_large_image",
    },
  },
  assetsUrl: "",
  baseUrl:
    process.env.REACT_APP_BASE_URL ||
    (process.env.NODE_ENV === "development" ? "http://127.0.0.1:8000" : ""),
};
export default config;
