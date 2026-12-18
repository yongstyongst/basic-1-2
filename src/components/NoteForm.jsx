import { useState } from 'react';
import Input from './Input';
import Button from './Button';

const emptyValues = {
  subject: '',
  title: '',
  question: '',
  my_answer: '',
  correct_answer: '',
  explanation: '',
  is_reviewed: false
};

const subjects = [
  '성인간호학',
  '여성간호학',
  '아동간호학',
  '지역사회간호학',
  '정신간호학',
  '간호관리학',
  '기본간호학',
  '보건의약관계법규',
  '기타'
];

function NoteForm({
  initialValues = {},
  onSubmit,
  submitLabel = '오답 저장'
}) {
  const [values, setValues] = useState({
    ...emptyValues,
    ...initialValues
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ''
    }));
  }

  function validate() {
    const nextErrors = {};

    if (!values.subject) {
      nextErrors.subject = '과목을 선택해 주세요.';
    }

    if (!values.title.trim()) {
      nextErrors.title = '제목을 입력해 주세요.';
    }

    if (!values.question.trim()) {
      nextErrors.question = '문제 내용을 입력해 주세요.';
    }

    if (!values.correct_answer.trim()) {
      nextErrors.correct_answer = '정답을 입력해 주세요.';
    }

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validate();

    setErrors(validationErrors);
    setSubmitError('');

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    const payload = {
      ...values,
      title: values.title.trim(),
      question: values.question.trim(),
      my_answer: values.my_answer.trim(),
      correct_answer: values.correct_answer.trim(),
      explanation: values.explanation.trim()
    };

    try {
      await onSubmit(payload);
    } catch {
      setSubmitError('저장에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="note-form" onSubmit={handleSubmit} noValidate>

      <fieldset disabled={submitting}>
        <div className="form-group">
          <label htmlFor="subject">과목 *</label>

          <select
            id="subject"
            name="subject"
            value={values.subject}
            onChange={handleChange}
            required
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'subject-error' : undefined}
          >
            <option value="">과목 선택</option>

            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>

          {errors.subject && (
            <p id="subject-error" className="field-error">
              {errors.subject}
            </p>
          )}
        </div>

        <Input
          id="title"
          label="오답 제목"
          value={values.title}
          onChange={handleChange}
          error={errors.title}
          required
        />

        <Input
          id="question"
          label="문제 내용"
          value={values.question}
          onChange={handleChange}
          error={errors.question}
          required
          multiline
        />

        <Input
          id="my_answer"
          label="내가 선택한 답"
          value={values.my_answer}
          onChange={handleChange}
        />

        <Input
          id="correct_answer"
          label="정답"
          value={values.correct_answer}
          onChange={handleChange}
          error={errors.correct_answer}
          required
        />

        <Input
          id="explanation"
          label="해설 및 학습 내용"
          value={values.explanation}
          onChange={handleChange}
          multiline
        />

        <label>
          <input
            type="checkbox"
            name="is_reviewed"
            checked={values.is_reviewed}
            onChange={handleChange}
          />
          복습 완료
        </label>
      </fieldset>

      {submitError && (
        <p className="field-error" role="alert">
          {submitError}
        </p>
      )}

      <Button type="submit" disabled={submitting}>
        {submitting ? '저장 중...' : submitLabel}
      </Button>
    </form>
  );
}

export default NoteForm;