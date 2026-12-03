export type Participant = { id: string; name: string; instructor: boolean };
export type Folder = { id: string; name: string };

export type PostInput = {
  type: "question" | "note";
  audience: "class" | "private";
  folderIds: string[];
  recipients: string[];
  instructors: boolean;
  summary: string;
  details: string;
};

export type PostSummary = Pick<PostInput, "type" | "audience" | "folderIds" | "summary"> & {
  id: string;
  author: Participant;
  createdAt: string;
  preview: string;
  unread: boolean;
};

export type Answer = { id: string; author: Participant; createdAt: string; details: string };
export type Comment = {
  id: string;
  author: Participant;
  createdAt: string;
  text: string;
  parentId?: string;
  resolved?: boolean;
};

export type Post = Omit<PostSummary, "unread"> & {
  details: string;
  views: number;
  canEdit: boolean;
  recipients?: string[];
  instructors?: boolean;
  answers: Answer[];
  comments: Comment[];
};

export type Board = {
  actor: Participant;
  course: { id: string; name: string };
  members: Participant[];
  folders: Folder[];
  posts: PostSummary[];
  counts: {
    unread: number;
    unanswered: number;
    total: number;
    instructorResponses: number;
    studentResponses: number;
    students: number;
  };
};
