import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../services/adminApi.js';
import { QUESTION_STATUSES } from '../../constants/game.constants.js';
import { Loader } from '../../components/Loader.jsx';
import { t } from '../../i18n/index.js';
import './AdminPages.css';

const EMPTY_FORM = {
  topic: '',
  difficulty: '',
  timeLimitSec: 30,
  text: '',
  opt0: '',
  opt1: '',
  opt2: '',
  opt3: '',
  correctOption: 0,
  solution: '',
  trick: '',
  status: QUESTION_STATUSES.PUBLISHED,
};

export default function AdminQuestionsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [importText, setImportText] = useState('');
  const [importFormat, setImportFormat] = useState('json');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [message, setMessage] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfTopic, setPdfTopic] = useState('');
  const [pdfDifficulty, setPdfDifficulty] = useState('');
  const [pdfCount, setPdfCount] = useState(10);
  const [pdfStatus, setPdfStatus] = useState(QUESTION_STATUSES.PUBLISHED);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-questions', search, statusFilter],
    queryFn: () => adminApi.listQuestions({ search, status: statusFilter }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-questions'] });

  const createMutation = useMutation({
    mutationFn: () =>
      adminApi.createQuestion({
        topic: form.topic,
        difficulty: form.difficulty,
        timeLimitSec: Number(form.timeLimitSec),
        text: form.text,
        options: [form.opt0, form.opt1, form.opt2, form.opt3],
        correctOption: Number(form.correctOption),
        solution: form.solution,
        trick: form.trick,
        status: form.status,
      }),
    onSuccess: () => {
      setForm(EMPTY_FORM);
      setMessage('');
      invalidate();
    },
    onError: (err) => setMessage(err.message),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminApi.updateQuestionStatus(id, status),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminApi.deleteQuestion(id),
    onSuccess: invalidate,
  });

  const importMutation = useMutation({
    mutationFn: () => adminApi.bulkImportQuestions({ format: importFormat, data: importText }),
    onSuccess: (res) => {
      setImportText('');
      setMessage(String(res.imported));
      invalidate();
    },
    onError: (err) => setMessage(err.message),
  });

  const pdfMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append('file', pdfFile);
      formData.append('topic', pdfTopic);
      formData.append('difficulty', pdfDifficulty);
      formData.append('count', String(pdfCount));
      formData.append('status', pdfStatus);
      return adminApi.uploadPdfQuestions(formData);
    },
    onSuccess: (res) => {
      setPdfFile(null);
      setMessage(t('admin.questions.pdfSuccess', { imported: res.imported }));
      invalidate();
    },
    onError: (err) => setMessage(err.message),
  });

  return (
    <div className="stack-md">
      <h1>{t('admin.questions.title')}</h1>
      {message ? <p className="text-muted">{message}</p> : null}

      <section className="card stack-md">
        <h2>{t('admin.questions.pdfTitle')}</h2>
        <p className="text-muted">{t('admin.questions.pdfSubtitle')}</p>
        <form
          className="stack-md"
          onSubmit={(e) => {
            e.preventDefault();
            if (!pdfFile) return;
            pdfMutation.mutate();
          }}
        >
          <input
            type="file"
            accept="application/pdf"
            className="field__input"
            onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
            required
          />
          <div className="row-wrap">
            <input
              className="field__input"
              placeholder={t('dashboard.topic')}
              value={pdfTopic}
              onChange={(e) => setPdfTopic(e.target.value)}
            />
            <input
              className="field__input"
              placeholder={t('dashboard.difficulty')}
              value={pdfDifficulty}
              onChange={(e) => setPdfDifficulty(e.target.value)}
            />
            <input
              type="number"
              className="field__input"
              min={1}
              max={50}
              value={pdfCount}
              onChange={(e) => setPdfCount(Number(e.target.value))}
              aria-label={t('admin.questions.pdfCount')}
            />
            <select
              className="field__input"
              value={pdfStatus}
              onChange={(e) => setPdfStatus(e.target.value)}
            >
              {Object.values(QUESTION_STATUSES).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={!pdfFile || pdfMutation.isPending}
          >
            {pdfMutation.isPending ? t('admin.questions.pdfUploading') : t('admin.questions.pdfButton')}
          </button>
        </form>
      </section>

      <section className="card stack-md">
        <h2>{t('admin.questions.create')}</h2>
        <form
          className="stack-md"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
        >
          <div className="row-wrap">
            <input
              className="field__input"
              placeholder={t('dashboard.topic')}
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              required
            />
            <input
              className="field__input"
              placeholder={t('dashboard.difficulty')}
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              required
            />
            <input
              type="number"
              className="field__input"
              value={form.timeLimitSec}
              onChange={(e) => setForm({ ...form, timeLimitSec: e.target.value })}
              min={5}
              required
            />
          </div>
          <input
            className="field__input"
            placeholder={t('admin.questions.questionPlaceholder')}
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
            required
          />
          <div className="admin-page__grid">
            <input
              className="field__input"
              placeholder={t('admin.questions.optionPlaceholder', { num: 1 })}
              value={form.opt0}
              onChange={(e) => setForm({ ...form, opt0: e.target.value })}
              required
            />
            <input
              className="field__input"
              placeholder={t('admin.questions.optionPlaceholder', { num: 2 })}
              value={form.opt1}
              onChange={(e) => setForm({ ...form, opt1: e.target.value })}
              required
            />
            <input
              className="field__input"
              placeholder={t('admin.questions.optionPlaceholder', { num: 3 })}
              value={form.opt2}
              onChange={(e) => setForm({ ...form, opt2: e.target.value })}
              required
            />
            <input
              className="field__input"
              placeholder={t('admin.questions.optionPlaceholder', { num: 4 })}
              value={form.opt3}
              onChange={(e) => setForm({ ...form, opt3: e.target.value })}
              required
            />
          </div>
          <div className="row-wrap">
            <select
              className="field__input"
              value={form.correctOption}
              onChange={(e) => setForm({ ...form, correctOption: Number(e.target.value) })}
            >
              <option value={0}>1</option>
              <option value={1}>2</option>
              <option value={2}>3</option>
              <option value={3}>4</option>
            </select>
            <select
              className="field__input"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {Object.values(QUESTION_STATUSES).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <textarea
            className="field__input admin-page__textarea"
            placeholder={t('game.solutionTitle')}
            value={form.solution}
            onChange={(e) => setForm({ ...form, solution: e.target.value })}
            required
          />
          <button type="submit" className="btn btn--primary" disabled={createMutation.isPending}>
            {t('admin.questions.create')}
          </button>
        </form>
      </section>

      <section className="card stack-md">
        <h2>{t('admin.questions.import')}</h2>
        <select
          className="field__input"
          value={importFormat}
          onChange={(e) => setImportFormat(e.target.value)}
        >
          <option value="json">JSON</option>
          <option value="csv">CSV</option>
        </select>
        <textarea
          className="field__input admin-page__textarea"
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
        />
        <button
          type="button"
          className="btn btn--secondary"
          disabled={!importText.trim() || importMutation.isPending}
          onClick={() => importMutation.mutate()}
        >
          {t('admin.questions.import')}
        </button>
      </section>

      <section className="card stack-md">
        <div className="row-wrap">
          <input
            className="field__input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.questions.searchPlaceholder')}
          />
          <select
            className="field__input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">{t('wrong.filters.all')}</option>
            {Object.values(QUESTION_STATUSES).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <Loader label={t('app.loading')} />
        ) : !data?.items?.length ? (
          <p className="text-muted">{t('admin.questions.empty')}</p>
        ) : (
          <ul className="admin-page__list">
            {data.items.map((q) => (
              <li key={q.id} className="card stack-sm">
                <div className="row-wrap">
                  <strong>{q.topic}</strong>
                  <span className="text-muted">{q.difficulty}</span>
                  <span className="text-muted">{q.status}</span>
                </div>
                <p>{q.text}</p>
                <div className="row-wrap">
                  {q.status !== QUESTION_STATUSES.PUBLISHED ? (
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() =>
                        statusMutation.mutate({ id: q.id, status: QUESTION_STATUSES.PUBLISHED })
                      }
                    >
                      {t('admin.questions.publish')}
                    </button>
                  ) : null}
                  {q.status !== QUESTION_STATUSES.ARCHIVED ? (
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() =>
                        statusMutation.mutate({ id: q.id, status: QUESTION_STATUSES.ARCHIVED })
                      }
                    >
                      {t('admin.questions.archive')}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => deleteMutation.mutate(q.id)}
                  >
                    {t('admin.questions.delete')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

