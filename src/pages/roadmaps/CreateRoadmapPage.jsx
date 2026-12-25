
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Textarea } from '../../components/common/Textarea';
import { RoadmapPreview } from '../../components/roadmaps/RoadmapPreview';
import { importRoadmap } from '../../services/roadmapService';
import {
  parseRoadmapJson,
  validateRoadmapStructure,
} from '../../utils/roadmapValidation';

export function CreateRoadmapPage() {
  const navigate = useNavigate();

  const [jsonText, setJsonText] = useState('');
  const [validationError, setValidationError] = useState('');
  const [validatedRoadmap, setValidatedRoadmap] = useState(null);

  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  function handleValidate() {
    setValidationError('');
    setValidatedRoadmap(null);
    setImportError('');
    setImportSuccess(false);

    const parseResult = parseRoadmapJson(jsonText);

    if (parseResult.error) {
      setValidationError(parseResult.error);
      return;
    }

    const structureError = validateRoadmapStructure(parseResult.data);

    if (structureError) {
      setValidationError(structureError);
      return;
    }

    setValidatedRoadmap(parseResult.data);
  }

  function handleJsonChange(event) {
    setJsonText(event.target.value);
    setValidationError('');
    setValidatedRoadmap(null);
    setImportError('');
    setImportSuccess(false);
  }

  function handleEditRoadmap() {
    setValidatedRoadmap(null);
    setValidationError('');
    setImportError('');
  }

  async function handleImportRoadmap() {
    if (!validatedRoadmap || isImporting || importSuccess) {
      return;
    }

    setIsImporting(true);
    setImportError('');

    try {
      const result = await importRoadmap(validatedRoadmap);

      if (result.error) {
        setImportError(result.error);
        return;
      }

      setImportSuccess(true);
    } catch (error) {
      setImportError(
        error.message || 'Something went wrong while importing your roadmap.'
      );
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="mb-3 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-2xl font-bold text-slate-900">
          Create New Roadmap
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          Paste your learning roadmap in JSON format. We will validate its
          structure before importing it.
        </p>
      </div>

      {!validatedRoadmap ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="space-y-5">
            <Textarea
              id="roadmap-json"
              label="Roadmap JSON"
              value={jsonText}
              onChange={handleJsonChange}
              placeholder={`{
  "schemaVersion": 1,
  "title": "Full Stack Development",
  "description": "Complete learning roadmap",
  "subjects": []
}`}
              hint="Paste your complete roadmap JSON here. Maximum size: 1 MB."
              rows={18}
              spellCheck={false}
            />

            {validationError && (
              <Alert type="error" title="Validation failed">
                {validationError}
              </Alert>
            )}

            <div className="flex flex-wrap justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => navigate('/dashboard')}
              >
                Cancel
              </Button>

              <Button
                onClick={handleValidate}
                disabled={!jsonText.trim()}
              >
                Validate Roadmap
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <Alert type="success" title="Roadmap validated successfully">
            Your roadmap structure is valid. Review the preview below before
            importing it.
          </Alert>

          <RoadmapPreview roadmap={validatedRoadmap} />

          {importError && (
            <Alert type="error" title="Import failed">
              {importError}
            </Alert>
          )}

          {importSuccess && (
            <Alert type="success" title="Roadmap imported successfully">
              Your roadmap and all its subjects and topics have been saved.
            </Alert>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            {!importSuccess ? (
              <>
                <Button
                  variant="secondary"
                  onClick={handleEditRoadmap}
                  disabled={isImporting}
                >
                  Edit JSON
                </Button>

                <Button
                  onClick={handleImportRoadmap}
                  loading={isImporting}
                  disabled={isImporting}
                >
                  Confirm & Import
                </Button>
              </>
            ) : (
              <Button onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
