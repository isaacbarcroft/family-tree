import EntryDetail from "@/components/EntryDetail"

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ photo?: string }>
}) {
  const { id } = await params
  const { photo } = await searchParams
  return <EntryDetail key={id} collection="memories" id={id} modal openPhoto={photo === "1"} />
}
