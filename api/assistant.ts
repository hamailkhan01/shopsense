import { handleAssistant } from "../shared/http";

export function POST(request: Request) {
  return handleAssistant(request, process.env);
}

export function OPTIONS(request: Request) {
  return handleAssistant(request, process.env);
}
