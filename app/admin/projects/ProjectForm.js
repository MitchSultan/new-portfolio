"use client";
import React, { useState } from 'react';
import { supabase } from '@/app/lib/supabase/server';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const asText = (value) => (Array.isArray(value) ? value.join(', ') : value || '');

const getInitialFormData = (initialData) => {
  const title = initialData.title || '';
  const cover =
    initialData.cover && typeof initialData.cover === 'object'
      ? initialData.cover
      : {};

  return {
    title,
    niche: '',
    image: '',
    live_url: '',
    description: '',
    technologies: '',
    features: '',
    timeline: '',
    team_size: '',
    challenges: '',
    results: '',
    ...initialData,
    slug: initialData.slug || slugify(title),
    summary: initialData.summary || '',
    year: initialData.year == null ? '' : String(initialData.year),
    introText: Array.isArray(initialData.intro)
      ? initialData.intro.join('\n\n')
      : '',
    servicesText: Array.isArray(initialData.services)
      ? initialData.services.join('\n')
      : '',
    cover_alt: cover.alt || (title ? `Website preview for ${title}` : ''),
    blocksText: JSON.stringify(
      Array.isArray(initialData.blocks) ? initialData.blocks : [],
      null,
      2
    ),
    closing_statement: initialData.closing_statement || '',
    portrait_tint: initialData.portrait_tint || '#f3ece7',
    technologies: asText(initialData.technologies),
    features: Array.isArray(initialData.features)
      ? initialData.features.join('\n')
      : initialData.features || '',
  };
};

export default function ProjectForm({ initialData = {}, isEditing = false }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(() => getInitialFormData(initialData));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'title' && !prev.slug ? { slug: slugify(value) } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const parsedYear = formData.year.trim() ? Number(formData.year) : null;
    if (parsedYear !== null && !Number.isInteger(parsedYear)) {
      alert('Enter a valid whole-number project year.');
      setLoading(false);
      return;
    }

    let blocks;
    try {
      blocks = JSON.parse(formData.blocksText);
      if (!Array.isArray(blocks)) {
        throw new Error('Case-study blocks must be a JSON array.');
      }
    } catch (error) {
      alert(`Invalid case-study blocks: ${error.message}`);
      setLoading(false);
      return;
    }

    const { introText, servicesText, blocksText, cover_alt, ...databaseFields } =
      formData;
    const submissionData = {
      ...databaseFields,
      slug: formData.slug.trim() || slugify(formData.title),
      summary: formData.summary.trim(),
      year: parsedYear,
      intro: introText
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
      services: servicesText
        .split('\n')
        .map((service) => service.trim())
        .filter(Boolean),
      cover: {
        src: formData.image.trim() || null,
        alt: cover_alt.trim() || `Website preview for ${formData.title}`,
      },
      blocks,
      closing_statement: formData.closing_statement.trim(),
      technologies: formData.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      features: formData.features
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      if (isEditing) {
        const { error } = await supabase
          .from('projects')
          .update(submissionData)
          .eq('id', initialData.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('projects')
          .insert(submissionData);
        if (error) throw error;
      }
      router.push('/admin/projects');
      router.refresh();
    } catch (error) {
      alert('Error saving project: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Niche</label>
          <input
            type="text"
            name="niche"
            value={formData.niche}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL slug</label>
          <input
            type="text"
            name="slug"
            required
            value={formData.slug}
            onChange={handleChange}
            placeholder="project-name"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Project year</label>
          <input
            type="number"
            name="year"
            min="1900"
            max="2100"
            value={formData.year}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">One-line summary</label>
          <input
            type="text"
            name="summary"
            value={formData.summary}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image URL</label>
          <input
            type="text"
            name="image"
            value={formData.image}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cover image alt text</label>
          <input
            type="text"
            name="cover_alt"
            value={formData.cover_alt}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Live URL</label>
          <input
            type="text"
            name="live_url"
            value={formData.live_url}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
          <textarea
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          ></textarea>
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Case-study introduction</label>
          <textarea
            name="introText"
            rows="5"
            value={formData.introText}
            onChange={handleChange}
            placeholder="Enter two short paragraphs, separated by a blank line."
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Services (one per line)</label>
          <textarea
            name="servicesText"
            rows="3"
            value={formData.servicesText}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Case-study content blocks (JSON array)</label>
          <textarea
            name="blocksText"
            rows="12"
            value={formData.blocksText}
            onChange={handleChange}
            placeholder={'[{"type":"text","heading":"The brief","paragraph":"..."},{"type":"wide","src":"/projects/example.webp","alt":"..."}]'}
            className="w-full font-mono text-sm px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Closing statement</label>
          <input
            type="text"
            name="closing_statement"
            value={formData.closing_statement}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Portrait panel tint</label>
          <input
            type="color"
            name="portrait_tint"
            value={formData.portrait_tint}
            onChange={handleChange}
            className="h-10 w-full border border-gray-300 bg-transparent p-1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Technologies (comma separated)</label>
          <input
            type="text"
            name="technologies"
            value={formData.technologies}
            onChange={handleChange}
            placeholder="React, Next.js, Tailwind"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Timeline</label>
          <input
            type="text"
            name="timeline"
            value={formData.timeline}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div>
           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Team Size</label>
           <input
            type="text"
            name="team_size"
            value={formData.team_size}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          />
        </div>
        <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Features (one per line)</label>
            <textarea
                name="features"
                rows="4"
                value={formData.features}
                onChange={handleChange}
                placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
            ></textarea>
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Challenges</label>
          <textarea
            name="challenges"
            rows="3"
            value={formData.challenges}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          ></textarea>
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Results</label>
          <textarea
            name="results"
            rows="3"
            value={formData.results}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary-500 focus:border-primary-500 bg-transparent"
          ></textarea>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Link href="/admin/projects" className="px-4 py-2 mr-3 text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
            Cancel
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-primary-600 text-white font-medium rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Project'}
        </button>
      </div>
    </form>
  );
}
