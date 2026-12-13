import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import { soloApi } from '../services/soloApi.js';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import { buildGamePath } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import { SearchBar } from '../components/ui/SearchBar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Feedback.jsx';
import './SoloSetupPage.css';

const DEFAULT_DIFFICULTIES = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
];
const DEFAULT_COUNTS = [3, 5, 10, 15];

export default function SoloSetupPage() {
  const navigate = useNavigate();
  const { data: config, isLoading } = usePublicConfig();

  const topics = config?.topics || [];
  const difficulties = config?.difficulties?.length ? config.difficulties : DEFAULT_DIFFICULTIES;
  const questionCounts = config?.questionCountOptions?.length
    ? config.questionCountOptions
    : DEFAULT_COUNTS;
  const soloEnabled = config?.featureFlags?.soloModeEnabled !== false;

  const [topicSearch, setTopicSearch] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [pdfFile, setPdfFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initializedCountRef = useRef(false);

  const filteredTopics = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    if (!q) return topics;
    return topics.filter((item) => item.name.toLowerCase().includes(q));
  }, [topics, topicSearch]);

  useEffect(() => {
    if (!topic && topics.length > 0) setTopic(topics[0].name);
    if (difficulties.length > 0 && !difficulties.some((d) => d.key === difficulty)) {
      setDifficulty(difficulties[0].key);
    }
    if (!initializedCountRef.current && config) {
      initializedCountRef.current = true;
      if (config.defaultQuestionCount) {
        setTotalQuestions(config.defaultQuestionCount);
      } else if (questionCounts.length > 0) {
        setTotalQuestions(questionCounts[0]);
      }
    }
  }, [topics, difficulties, questionCounts, config, topic, difficulty]);

  if (isLoading) {
    return (
      <main className="container page-shell">
        <Skeleton className="solo-setup__skeleton" />
      </main>
    );
  }

  const handleStart = async (e) => {
    e.preventDefault();
    setError('');
    if (!topic.trim() && !pdfFile) return;
    setLoading(true);
    try {
      let data;
      if (pdfFile) {
        const formData = new FormData();
        formData.append('file', pdfFile);
        formData.append('topic', topic.trim() || pdfFile.name.replace(/\.pdf$/i, ''));
        formData.append('difficulty', difficulty.trim());
        formData.append('totalQuestions', String(Number(totalQuestions) || 5));
        data = await soloApi.startFromPdf(formData);
      } else {
        data = await soloApi.start({
          topic: topic.trim(),
          difficulty: difficulty.trim(),
          totalQuestions: Number(totalQuestions),
        });
      }
      navigate(buildGamePath(data.roomId));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container page-shell solo-setup">
      <PageHeader title={t('solo.title')} subtitle={t('solo.subtitle')} />

      {!soloEnabled ? (
        <Card>
          <p className="error-text" role="alert">
            {t('solo.disabled')}
          </p>
        </Card>
      ) : (
        <Card className="solo-setup__card">
          <form className="stack-md" onSubmit={handleStart}>
            {topics.length > 0 ? (
              <div className="stack-sm">
                <SearchBar
                  id="solo-topic-search"
                  value={topicSearch}
                  onChange={setTopicSearch}
                  placeholder={t('solo.searchTopic')}
                />
                <Select
                  id="solo-topic"
                  label={t('dashboard.topic')}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  options={filteredTopics.map((item) => ({
                    value: item.name,
                    label: item.name,
                  }))}
                />
              </div>
            ) : (
              <Input
                id="solo-topic"
                label={t('dashboard.topic')}
                placeholder={t('dashboard.topicPlaceholder')}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required={!pdfFile}
              />
            )}

            <div className="solo-setup__row">
              <Select
                id="solo-difficulty"
                label={t('dashboard.difficulty')}
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                options={difficulties.map((d) => ({ value: d.key, label: d.label }))}
              />

              <Input
                id="solo-count"
                type="number"
                min={1}
                max={100}
                label={t('dashboard.questions')}
                value={totalQuestions}
                onChange={(e) => setTotalQuestions(e.target.value)}
                onBlur={() =>
                  setTotalQuestions((prev) => Math.max(1, Math.min(100, Number(prev) || 5)))
                }
                required
              />
            </div>

            <div className="field">
              <label htmlFor="solo-pdf" className="field__label">
                {t('solo.docLabel')}
              </label>
              <input
                id="solo-pdf"
                type="file"
                accept="application/pdf"
                className="field__input"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
              <span className="field__hint">
                {pdfFile ? t('solo.docSelected', { name: pdfFile.name }) : t('solo.docHint')}
              </span>
            </div>

            {error ? (
              <p className="error-text" role="alert">
                {error}
              </p>
            ) : null}

            <div>
              <Button
                type="submit"
                size="lg"
                loading={loading}
                iconLeft={<Play size={17} aria-hidden="true" />}
              >
                {loading ? t('solo.starting') : t('solo.start')}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </main>
  );
}
