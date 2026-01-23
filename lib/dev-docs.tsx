export type { DevDoc, DevDocCategory } from "@/lib/dev-docs/types"

import { architectureDocs } from "@/lib/dev-docs/architecture"
import { performanceDocs } from "@/lib/dev-docs/performance"
import { stateDocs } from "@/lib/dev-docs/state"
import { uiDocs } from "@/lib/dev-docs/ui"

export const devDocs = [architectureDocs, stateDocs, uiDocs, performanceDocs]
