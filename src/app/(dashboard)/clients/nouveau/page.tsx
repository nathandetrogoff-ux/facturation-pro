import { ClientForm } from "@/components/client-form";

export const dynamic = "force-dynamic";

export default function NouveauClientPage() {
  return <ClientForm mode="create" />;
}
