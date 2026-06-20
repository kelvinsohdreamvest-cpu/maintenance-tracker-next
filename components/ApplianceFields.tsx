import { getT } from '@/lib/t';

type Appliance = {
  type?: string;
  brand?: string | null;
  model?: string | null;
  purchased_date?: string | null;
  notes?: string | null;
};

export default async function ApplianceFields({
  types,
  appliance,
}: {
  types: string[];
  appliance?: Appliance;
}) {
  const { t } = await getT();
  return (
    <>
      <div className="mb-4">
        <label className="label">{t('appliance_type_req')}</label>
        <select name="type" required defaultValue={appliance?.type || ''} className="input">
          <option value="">{t('select_type')}</option>
          {types.map((ty) => (
            <option key={ty} value={ty}>{ty}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">{t('field_brand')}</label>
          <input name="brand" defaultValue={appliance?.brand || ''} placeholder="e.g. Daikin, Samsung" className="input" />
        </div>
        <div>
          <label className="label">{t('model')}</label>
          <input name="model" defaultValue={appliance?.model || ''} placeholder="e.g. FTK25TV" className="input" />
        </div>
      </div>
      <div className="mt-4">
        <label className="label">{t('purchase_date')}</label>
        <input type="date" name="purchased_date" defaultValue={appliance?.purchased_date || ''} className="input" />
      </div>
      <div className="mt-4">
        <label className="label">{t('notes')}</label>
        <textarea name="notes" rows={3} defaultValue={appliance?.notes || ''} className="input" />
      </div>
    </>
  );
}
