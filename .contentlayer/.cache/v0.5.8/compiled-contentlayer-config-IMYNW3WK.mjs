// contentlayer.config.ts
import { defineDocumentType, makeSource } from "contentlayer2/source-files";
import * as path from "path";
var Article = defineDocumentType(() => ({
  name: "Article",
  filePathPattern: "**/*.mdx",
  contentType: "mdx",
  fields: {
    title: { type: "string", required: true },
    slug: { type: "string", required: true },
    date: { type: "date", required: true },
    excerpt: { type: "string", required: true },
    coverImage: { type: "string", required: false },
    tags: { type: "list", of: { type: "string" }, required: false, default: [] },
    readTime: { type: "string", required: false },
    draft: { type: "boolean", required: false, default: false }
  },
  computedFields: {
    url: { type: "string", resolve: (doc) => `/insights/${doc.slug}` }
  }
}));
var contentlayer_config_default = makeSource({
  contentDirPath: path.join(process.cwd(), "content"),
  documentTypes: [Article],
  mdx: {
    // MDX options
  }
});
export {
  Article,
  contentlayer_config_default as default
};
//# sourceMappingURL=compiled-contentlayer-config-IMYNW3WK.mjs.map
