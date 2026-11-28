import { defineDocumentType, makeSource } from 'contentlayer2/source-files';
import * as path from 'path';

export const Article = defineDocumentType(() => ({
  name: 'Article',
  filePathPattern: '**/*.mdx',
  contentType: 'mdx',
  fields: {
    title: { type: 'string', required: true },
    slug: { type: 'string', required: true },
    date: { type: 'date', required: true },
    excerpt: { type: 'string', required: true },
    coverImage: { type: 'string', required: false },
    tags: { type: 'list', of: { type: 'string' }, required: false, default: [] },
    readTime: { type: 'string', required: false },
    draft: { type: 'boolean', required: false, default: false },
  },
  computedFields: {
    url: { type: 'string', resolve: (doc) => `/insights/${doc.slug}` },
  },
}));

export default makeSource({
  contentDirPath: path.join(process.cwd(), 'content'),
  documentTypes: [Article],
  mdx: {
    // MDX options
  },
});