import { getT } from '@/lib/t';

type Record = {
  service_date?: string;
  next_service_date?: string | null;
  issue?: string | null;
  action_taken?: string | null;
  technician?: string | null;
  cost?: number | null;
  notes?: string | null;
};

export default async function ServiceFields({ record, today }: { record?: Record; today: string }) {
  const { t } = await getT();
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">{t('service_date_req')}</label>
          <input type="date" name="service_date" required defaultValue={record?.service_date || today} className="input" />
        </div>
        <div>
          <label className="label">{t('next_service_date')}</label>
          <input type="date" name="next_service_date" defaultValue={record?.next_service_date || ''} className="input" />
        </div>
      </div>
      <div className="mt-4">
        <label className="label">{t('issue_label')}</label>
        <textarea name="issue" rows={2} defaultValue={record?.issue || ''} placeholder={t('ph_issue')} className="input" />
      </div>
      <div className="mt-4">
        <label className="label">{t('action_label')}</label>
        <textarea name="action_taken" rows={2} defaultValue={record?.action_taken || ''} placeholder={t('ph_action')} className="input" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <div>
          <label className="label">{t('technician_label')}</label>
          <input name="technician" defaultValue={record?.technician || ''} placeholder={t('ph_technician')} className="input" />
        </div>
        <div>
          <label className="label">{t('cost_label')}</label>
          <input type="number" name="cost" step="0.01" min="0" defaultValue={record?.cost ?? ''} placeholder="0.00" className="input" />
        </div>
      </div>
      <div className="mt-4">
        <label className="label">{t('additional_notes')}</label>
        <textarea name="notes" rows={2} defaultValue={record?.notes || ''} className="input" />
      </div>
    </>
  );
}
