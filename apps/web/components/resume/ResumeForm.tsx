'use client';

import { useRef, useState } from 'react';
import { RESUME_MAX_FILE_BYTES, resumeTextSchema } from '@jobpilot/shared';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { FormField } from '@/components/common/FormField';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useSaveResume } from '@/hooks/useResume';
import { errorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';

export function ResumeForm({ hasResume }: { hasResume: boolean }) {
  const save = useSaveResume();
  const fileInput = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string>();

  const submit = (source: File | { text: string }) => {
    setError(undefined);
    save.mutate(source, {
      onSuccess: () => {
        setText('');
        toast.success('Resume saved', {
          description: 'New jobs use it. Open an older job and re-analyze it to update its score.',
        });
      },
      onError: (e) => setError(errorMessage(e)),
    });
  };
  const pickFile = (file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf') setError('Choose a PDF file.');
    else if (file.size > RESUME_MAX_FILE_BYTES) setError('The file is larger than 2 MB.');
    else submit(file);
  };
  const pasteText = () => {
    const result = resumeTextSchema.safeParse({ text });
    if (result.success) submit(result.data);
    else setError(result.error.issues[0]?.message);
  };

  return (
    <Tabs
      defaultValue="upload"
      onValueChange={() => setError(undefined)}
      className="bg-card gap-4 rounded-2xl border dark:border-transparent p-4 md:p-6"
    >
      <TabsList>
        <TabsTrigger value="upload">Upload PDF</TabsTrigger>
        <TabsTrigger value="paste">Paste text</TabsTrigger>
      </TabsList>
      <TabsContent value="upload" className="grid gap-2">
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            pickFile(event.dataTransfer.files[0]);
          }}
          className={cn(
            'flex flex-col items-center gap-3 rounded-xl border border-dashed px-4 py-10 text-center',
            dragging && 'border-primary bg-accent',
          )}
        >
          <p className="text-muted-foreground text-sm">Drop a PDF here, up to 2 MB, or</p>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf"
            className="hidden"
            data-testid="resume-file"
            onChange={(event) => {
              pickFile(event.target.files?.[0]);
              // Allow choosing the same file again.
              event.target.value = '';
            }}
          />
          <SubmitButton
            type="button"
            pending={save.isPending}
            onClick={() => fileInput.current?.click()}
          >
            {!save.isPending && <Upload aria-hidden />}
            {hasResume ? 'Replace resume' : 'Choose file'}
          </SubmitButton>
        </div>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </TabsContent>
      <TabsContent value="paste" className="grid gap-4">
        <FormField id="resume-text" label="Resume text" error={error}>
          {(props) => (
            <Textarea
              {...props}
              className="max-h-[50vh] min-h-48"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          )}
        </FormField>
        <SubmitButton type="button" className="w-fit" pending={save.isPending} onClick={pasteText}>
          Save resume
        </SubmitButton>
      </TabsContent>
    </Tabs>
  );
}
