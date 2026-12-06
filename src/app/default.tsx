import { notFound } from "next/navigation"

// The detail slot also clears on unmatched URLs. Keep the main slot a 404.
export default function MissingPage() {
  notFound()
}
