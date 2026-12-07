import type { NextRequest } from "next/server";
import { authorBodySchema } from "@/features/authors/validators/author.validator";
import {
  createAuthor,
  listAllAuthors,
} from "@/features/authors/services/admin-author.service";
import { requireSession } from "@/server/auth/guards";
import { created, handleApiError, ok } from "@/server/utils/api-response";

export async function GET() {
  try {
    await requireSession();
    const authors = await listAllAuthors();
    return ok({ authors });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession("authors:manage");
    const body = await request.json();
    const input = authorBodySchema.parse(body);
    const author = await createAuthor(input);
    return created({ author }, "Author created");
  } catch (error) {
    return handleApiError(error);
  }
}
