import { documentTypes } from "./documents";
import { objectTypes } from "./objects";

export { singletonTypes } from "./documents";
export const schemaTypes = [...objectTypes, ...documentTypes];
