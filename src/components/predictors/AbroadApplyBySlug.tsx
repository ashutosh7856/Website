import { AbroadApplyDialog } from "@/components/study-abroad/AbroadApplyDialog";
import { ABROAD_UNIVERSITIES, type AbroadCountryId } from "@/data/abroadUniversities";

/**
 * The study-abroad "Get help applying" dialog for one university, looked up by
 * slug and country. Loaded lazily by the predictor strip so the predictor page
 * does not ship the university lists until a visitor clicks Apply.
 */
export default function AbroadApplyBySlug({
  slug,
  country,
  onClose,
}: {
  slug: string;
  country: AbroadCountryId;
  onClose: () => void;
}) {
  const university = ABROAD_UNIVERSITIES.find((u) => u.slug === slug && u.country === country);
  if (!university) return null;
  return <AbroadApplyDialog university={university} onClose={onClose} />;
}
