import { handleProducts } from "../shared/http";

export function GET(request: Request) {
  return handleProducts(request);
}
