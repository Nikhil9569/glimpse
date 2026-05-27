"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  projectSchema,
  type ProjectFormValues,
} from "@/lib/validation/project-schema";
import { submitProject } from "@/app/auth/actions/project-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Category {
  id: string;
  name: string;
}

export function SubmitForm({ categories }: { categories: Category[] }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: "",
      description: "",
      github_url: "",
      demo_url: "",
      hero_image: "",
      tags: [],
      tech_stack: [],
    },
  });

  const selectedCategory = watch("category_id");
  const tags = watch("tags");
  const techStack = watch("tech_stack");
  const heroImage = watch("hero_image");

  async function onSubmit(values: ProjectFormValues) {
    setServerError(null);
    setIsSubmitting(true);

    // Build FormData to send to the server action
    const formData = new FormData();
    formData.set("title", values.title);
    formData.set("description", values.description);
    formData.set("github_url", values.github_url);
    formData.set("demo_url", values.demo_url ?? "");
    formData.set("hero_image", values.hero_image ?? "");
    formData.set("category_id", values.category_id);
    formData.set("tags", values.tags.join(","));
    formData.set("tech_stack", values.tech_stack.join(","));

    const result = await submitProject(formData);

    // If we get a result back, it means insert failed (otherwise the action redirected)
    if (result && !result.ok) {
      setServerError(result.error);
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title */}
      <div>
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          {...register("title")}
          placeholder="e.g. Pixel Weather Dashboard"
          className="mt-1.5"
        />
        {errors.title && (
          <p className="text-sm text-red-600 mt-1">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          {...register("description")}
          rows={4}
          placeholder="What does your project do? What makes it cool?"
          className="mt-1.5"
        />
        {errors.description && (
          <p className="text-sm text-red-600 mt-1">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* GitHub URL */}
      <div>
        <Label htmlFor="github_url">GitHub URL</Label>
        <Input
          id="github_url"
          type="url"
          {...register("github_url")}
          placeholder="https://github.com/yourname/yourrepo"
          className="mt-1.5"
        />
        {errors.github_url && (
          <p className="text-sm text-red-600 mt-1">
            {errors.github_url.message}
          </p>
        )}
      </div>

      {/* Demo URL */}
      <div>
        <Label htmlFor="demo_url">
          Live Demo URL <span className="text-stone-500">(optional)</span>
        </Label>
        <Input
          id="demo_url"
          type="url"
          {...register("demo_url")}
          placeholder="https://yourproject.vercel.app"
          className="mt-1.5"
        />
        {errors.demo_url && (
          <p className="text-sm text-red-600 mt-1">
            {errors.demo_url.message}
          </p>
        )}
        <p className="text-xs text-stone-500 mt-1">
          A deployed URL (Vercel, Netlify, etc.) so viewers can see it running.
        </p>
      </div>

    {/* Hero image */}
<HeroImageInput
  value={heroImage ?? ""}
  onChange={(url) => setValue("hero_image", url, { shouldValidate: true })}
/>

      {/* Category */}
      <div>
        <Label htmlFor="category_id">Category</Label>
        <Select
          value={selectedCategory}
          onValueChange={(value) =>
            setValue("category_id", value as ProjectFormValues["category_id"], {
              shouldValidate: true,
            })
          }
        >
          <SelectTrigger className="mt-1.5">
            <SelectValue placeholder="Choose a category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category_id && (
          <p className="text-sm text-red-600 mt-1">
            {errors.category_id.message}
          </p>
        )}
      </div>

      {/* Tags */}
      <TagInput
        label="Tags"
        hint="Up to 5 tags. Press Enter or comma to add."
        value={tags}
        onChange={(newTags) =>
          setValue("tags", newTags, { shouldValidate: true })
        }
        max={5}
        error={errors.tags?.message}
      />

      {/* Tech Stack */}
      <TagInput
        label="Tech Stack"
        hint="e.g. React, TypeScript, Tailwind. Up to 10."
        value={techStack}
        onChange={(newStack) =>
          setValue("tech_stack", newStack, { shouldValidate: true })
        }
        max={10}
        error={errors.tech_stack?.message}
      />

      {/* Server error */}
      {serverError && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded text-sm">
          {serverError}
        </div>
      )}

      {/* Submit */}
      <Button type="submit" disabled={isSubmitting} size="lg" className="w-full">
        {isSubmitting ? "Submitting..." : "Submit project"}
      </Button>
    </form>
  );
}

// ============================================================================
// TAG INPUT COMPONENT
// Simple chip-style tag input — type, press Enter or comma to add a tag.
// ============================================================================

interface TagInputProps {
  label: string;
  hint: string;
  value: string[];
  onChange: (tags: string[]) => void;
  max: number;
  error?: string;
}

// ============================================================================
// HERO IMAGE INPUT
// Upload a screenshot to Supabase Storage, then return the public URL.
// ============================================================================

interface HeroImageInputProps {
  value: string;
  onChange: (url: string) => void;
}

function HeroImageInput({ value, onChange }: HeroImageInputProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    // Client-side validation
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5MB or smaller");
      return;
    }
    if (!["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(file.type)) {
      setError("Only PNG, JPEG, or WebP images allowed");
      return;
    }

    setUploading(true);

    try {
      const supabase = createClient();

      // Get current user (we need their ID for the file path)
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("You must be signed in to upload images");
        setUploading(false);
        return;
      }

      // Build a unique filename: <user_id>/<timestamp>-<random>.<ext>
      const ext = file.name.split(".").pop() ?? "png";
      const filename = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      // Upload the file
      const { error: uploadError } = await supabase.storage
        .from("project-images")
        .upload(filename, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get the public URL
      const { data: urlData } = supabase.storage
        .from("project-images")
        .getPublicUrl(filename);

      onChange(urlData.publicUrl);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    onChange("");
    setError(null);
  }

  return (
    <div>
      <Label>Hero image (optional)</Label>
      <div className="mt-1.5">
        {value ? (
          <div className="relative inline-block">
            <img
              src={value}
              alt="Hero preview"
              className="rounded-md border border-stone-200 max-h-48"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemove}
              className="mt-2"
            >
              Remove image
            </Button>
          </div>
        ) : (
          <div className="border-2 border-dashed border-stone-200 rounded-md p-6 text-center">
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleFileChange}
              disabled={uploading}
              className="block w-full text-sm text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-stone-900 file:text-white file:text-sm hover:file:bg-stone-800 file:cursor-pointer cursor-pointer disabled:opacity-50"
            />
            {uploading && (
              <p className="text-sm text-stone-500 mt-2">Uploading...</p>
            )}
          </div>
        )}
        {error && (
          <p className="text-sm text-red-600 mt-1">{error}</p>
        )}
        <p className="text-xs text-stone-500 mt-1">
          A screenshot of your project's homepage. PNG, JPEG, or WebP, up to 5MB.
        </p>
      </div>
    </div>
  );
}

function TagInput({ label, hint, value, onChange, max, error }: TagInputProps) {
  const [input, setInput] = useState("");

  function addTag(raw: string) {
    const tag = raw.trim().toLowerCase();
    if (!tag) return;
    if (value.includes(tag)) return;
    if (value.length >= max) return;
    onChange([...value, tag]);
  }

  function removeTag(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
      setInput("");
    } else if (e.key === "Backspace" && !input && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  }

  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1.5 flex flex-wrap gap-2 p-2 border rounded-md bg-white min-h-[2.75rem] focus-within:ring-2 focus-within:ring-stone-900">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 bg-stone-100 px-2 py-0.5 rounded text-sm"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-stone-500 hover:text-stone-900"
              aria-label={`Remove ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? "Type and press Enter..." : ""}
          className="flex-1 min-w-[120px] outline-none text-sm bg-transparent"
          disabled={value.length >= max}
        />
      </div>
      <p className="text-xs text-stone-500 mt-1">{hint}</p>
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  );
}