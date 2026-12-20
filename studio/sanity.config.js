import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes/index.js'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

if (!projectId) {
  throw new Error('Missing SANITY_STUDIO_PROJECT_ID. Copy .env.example to .env and add your project ID.')
}

// Custom Studio menu: a dedicated "Project Screenshots" page where each project
// opens straight to its "Preview image" field, so screenshots can be changed
// without touching code or the CMS query.
const structure = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Project Screenshots')
        .child(
          S.documentList()
            .title('Project Screenshots')
            .filter('_type == "project"')
            .defaultOrdering([{field: 'order', direction: 'asc'}])
            .child((documentId) =>
              S.document().documentId(documentId).schemaType('project')
            )
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (item) => item.getId() !== 'project' && item.getId() !== 'siteSettings'
      ),
      S.listItem()
        .title('Site Settings')
        .child(S.document().schemaType('siteSettings').documentId('site-settings')),
    ])

export default defineConfig({
  name: 'default',
  title: 'Imbeka Portfolio',
  projectId,
  dataset,
  plugins: [structureTool({structure}), visionTool()],
  schema: {types: schemaTypes},
})
