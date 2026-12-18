import type { DeleteResponse } from "../types/common";
import type {
  AssignTemplateToFolderBody,
  AssignTemplateToFolderResponse,
  CreateDocumentTemplateFolderBody,
  DocumentTemplateFolder,
  ListDocumentTemplateFoldersResponse,
  UpdateDocumentTemplateFolderBody
} from "../types/document-template-folders";
import { V1DocumentTemplateFolders } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * Document template folder resource. Accessed via `client.documentTemplateFolders`.
 *
 * Folders group document templates and support nesting via `parentId`. A template
 * is placed in a folder with `assign()`.
 */
export class DocumentTemplateFoldersResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1DocumentTemplateFolders(this.http);

  /**
   * List all document template folders and their assignments.
   *
   * @returns All folders and a flat list of template-to-folder assignments.
   */
  async list(): Promise<ListDocumentTemplateFoldersResponse> {
    return this.v1.documentTemplateFolderList();
  }

  /**
   * Create a new document template folder.
   *
   * @param body - Folder properties. `name` is required. Set `parentId` for nesting.
   * @returns The created folder.
   */
  async create(body: CreateDocumentTemplateFolderBody): Promise<DocumentTemplateFolder> {
    return this.v1.documentTemplateFolderCreate(body);
  }

  /**
   * Update a folder's properties.
   *
   * @param folderId - Folder UUID.
   * @param body - Fields to update. Set `parentId` to `null` to move to root level.
   * @returns The updated folder.
   */
  async update(
    folderId: string,
    body: UpdateDocumentTemplateFolderBody
  ): Promise<DocumentTemplateFolder> {
    return this.v1.documentTemplateFolderUpdate(folderId, body);
  }

  /**
   * Delete a folder and every folder below it. Templates filed anywhere in that
   * subtree move to the folder's parent, or to no folder when it is at the top
   * level; they are never deleted.
   *
   * @param folderId - Folder UUID.
   * @returns Confirmation carrying the deleted folder's id.
   */
  async delete(folderId: string): Promise<DeleteResponse> {
    return this.v1.documentTemplateFolderDelete(folderId);
  }

  /**
   * Assign a document template to a folder, or remove it from its folder.
   *
   * @param body - Template id and target folder id. Set `folderId` to `null` to unassign.
   * @returns Confirmation of the assignment.
   */
  async assign(body: AssignTemplateToFolderBody): Promise<AssignTemplateToFolderResponse> {
    return this.v1.documentTemplateFolderAssign(body);
  }
}
