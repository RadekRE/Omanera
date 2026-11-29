import createNextIntlPlugin from "next-intl/plugin";
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
export default withNextIntl({
  async redirects() {
    return [{ source: "/:locale(cs|de|en|pl)/projects/aurelian-almar", destination: "/:locale/projects/almar", permanent: true }];
  }
});
