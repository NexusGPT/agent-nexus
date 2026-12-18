import type {
  AssignSkillToFolderBody,
  AssignSkillToFolderResponse,
  CreateSkillFolderBody,
  ListSkillFoldersResponse,
  SkillFolder,
  UpdateSkillFolderBody
} from "../types/skill-folders";
import { V1SkillFolders } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

export class SkillFoldersResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1SkillFolders(this.http);

  async list(): Promise<ListSkillFoldersResponse> {
    return this.v1.skillFolderList();
  }

  async create(body: CreateSkillFolderBody): Promise<SkillFolder> {
    return this.v1.skillFolderCreate(body);
  }

  async update(folderId: string, body: UpdateSkillFolderBody): Promise<SkillFolder> {
    return this.v1.skillFolderUpdate(folderId, body);
  }

  async delete(folderId: string): Promise<{ id: string; deleted: true }> {
    return this.v1.skillFolderDelete(folderId);
  }

  async assign(body: AssignSkillToFolderBody): Promise<AssignSkillToFolderResponse> {
    return this.v1.skillFolderAssign(body);
  }
}
