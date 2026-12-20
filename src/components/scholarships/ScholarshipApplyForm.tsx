'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';

export function ScholarshipApplyForm({
  scholarshipId,
  isActiveMember,
}: {
  scholarshipId: string;
  isActiveMember: boolean;
}) {
  const [applicantName, setApplicantName] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [institution, setInstitution] = useState('');
  const [gpa, setGpa] = useState('');
  const [statement, setStatement] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  if (!isActiveMember) {
    return (
      <Alert variant="info" className="flex flex-wrap items-center justify-between gap-3">
        <span>Active approved membership is required to submit a scholarship application.</span>
        <Button asChild size="sm" variant="outline">
          <Link href="/member/login">Member Sign In</Link>
        </Button>
      </Alert>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/scholarships/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scholarship_id: scholarshipId,
          applicant_name: applicantName,
          education_level: educationLevel,
          institution,
          gpa: gpa ? Number(gpa) : null,
          statement,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: json.error || 'Submission failed' });
      } else {
        setFeedback({
          type: 'success',
          text: 'Scholarship application submitted successfully.',
        });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 border-t border-heritage-gold/25 pt-4">
      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'}>
          {feedback.text}
        </Alert>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Applicant Full Name</Label>
          <Input
            required
            value={applicantName}
            onChange={(e) => setApplicantName(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label>Education Level</Label>
          <Input
            required
            placeholder="High School / Bachelor / Master"
            value={educationLevel}
            onChange={(e) => setEducationLevel(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label>School / University</Label>
          <Input
            required
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label>GPA (Optional)</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            max="4"
            value={gpa}
            onChange={(e) => setGpa(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label>Personal Statement</Label>
        <Textarea
          required
          value={statement}
          onChange={(e) => setStatement(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit Scholarship Application'}
      </Button>
    </form>
  );
}
