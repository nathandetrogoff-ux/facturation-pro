import { DepensesFormPage } from "@/components/depenses-form-page";

interface ModifierDepensePageProps {
  params: Promise<{ id: string }>;
}

export default async function ModifierDepensePage({
  params,
}: ModifierDepensePageProps) {
  const { id } = await params;
  return <DepensesFormPage mode="edit" depenseId={id} />;
}
