"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  projectSchema,
  type ProjectFormValues,
} from "@/lib/validation/project-schema";
import { submitProject, updateProject } from "@/app/auth/actions/project-actions";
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
import { UploadCloud, X } from "lucide-react";

interface Category {
  id: string;
  name: string;
}

interface Project {
  id: string;
  title: string;
  description: string;
  github_url: string;
  demo_url: string | null;
  hero_image: string | null;
  category_id: string;
  tags: string[];
  tech_stack: string[];
}

interface ProjectFormProps {
  categories: Category[];
  project?: Project;
}

export function ProjectForm({ categories, project }: ProjectFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!project;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: project?.title ?? "",
      description: project?.description ?? "",
      github_url: project?.github_url ?? "",
      demo_url: project?.demo_url ?? "",
      hero_image: project?.hero_image ?? "",
      category_id: (project?.category_id as never) ?? "",
      tags: project?.tags ?? [],
      tech_stack: project?.tech_stack ?? [],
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

    let result;
    if (isEditMode && project) {
      result = await updateProject(project.id, formData);
    } else {
      result = await submitProject(formData);
    }

    // If we get a result back, it means action failed (otherwise it redirected)
    if (result && !result.ok) {
      setServerError(result.error);
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-card border border-border/60 dark:border-border/30 rounded-2xl p-6 sm:p-8 shadow-sm">
      {/* Title */}
      <div className="space-y-1.5">
        <Label htmlFor="title" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Title</Label>
        <Input
          id="title"
          {...register("title")}
          placeholder="e.g. Pixel Weather Dashboard"
          className="mt-1 bg-background border-border/80 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500"
        />
        {errors.title && (
          <p className="text-xs text-rose-500 mt-1 font-medium">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <Label htmlFor="description" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description</Label>
        <Textarea
          id="description"
          {...register("description")}
          rows={4}
          placeholder="What does your project do? What makes it cool?"
          className="mt-1 bg-background border-border/80 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500"
        />
        {errors.description && (
          <p className="text-xs text-rose-500 mt-1 font-medium">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* GitHub URL */}
      <div className="space-y-1.5">
        <Label htmlFor="github_url" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">GitHub URL</Label>
        <Input
          id="github_url"
          type="url"
          {...register("github_url")}
          placeholder="https://github.com/yourname/yourrepo"
          className="mt-1 bg-background border-border/80 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500"
        />
        {errors.github_url && (
          <p className="text-xs text-rose-500 mt-1 font-medium">
            {errors.github_url.message}
          </p>
        )}
      </div>

      {/* Demo URL */}
      <div className="space-y-1.5">
        <Label htmlFor="demo_url" className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
          <span>Live Demo URL</span>
          <span className="text-[10px] text-muted-foreground/60 font-semibold lowercase">optional</span>
        </Label>
        <Input
          id="demo_url"
          type="url"
          {...register("demo_url")}
          placeholder="https://yourproject.vercel.app"
          className="mt-1 bg-background border-border/80 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500"
        />
        {errors.demo_url && (
          <p className="text-xs text-rose-500 mt-1 font-medium">
            {errors.demo_url.message}
          </p>
        )}
        <p className="text-[10px] text-muted-foreground/60 leading-normal">
          Provide a deployed URL (Vercel, Netlify, etc.) so viewers can preview it in Glimpse's viewport browser simulator.
        </p>
      </div>

      {/* Hero image */}
      <HeroImageInput
        value={heroImage ?? ""}
        onChange={(url) => setValue("hero_image", url, { shouldValidate: true })}
      />

      {/* Category */}
      <div className="space-y-1.5">
        <Label htmlFor="category_id" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</Label>
        <Select
          value={selectedCategory}
          onValueChange={(value) =>
            setValue("category_id", value as ProjectFormValues["category_id"], {
              shouldValidate: true,
            })
          }
        >
          <SelectTrigger className="mt-1 bg-background border-border/80 focus-visible:ring-indigo-500/20 focus-visible:border-indigo-500">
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
          <p className="text-xs text-rose-500 mt-1 font-medium">
            {errors.category_id.message}
          </p>
        )}
      </div>

      {/* Tags */}
      <TagInput
        label="Tags"
        hint="Up to 5 tags. Type and press Enter or comma to add."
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
        <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg text-sm font-semibold">
          {serverError}
        </div>
      )}

      {/* Submit */}
      <Button type="submit" disabled={isSubmitting} size="lg" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm shadow-indigo-500/10 cursor-pointer py-6">
        {isSubmitting ? (
          <>
            <span className="inline-block w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            {isEditMode ? "Saving changes..." : "Uploading project..."}
          </>
        ) : isEditMode ? "Save changes" : "Submit project showcase"}
      </Button>
    </form>
  );
}

// ============================================================================
// TAG INPUT COMPONENT
// ============================================================================

interface TagInputProps {
  label: string;
  hint: string;
  value: string[];
  onChange: (tags: string[]) => void;
  max: number;
  error?: string;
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
    <div className="space-y-1.5">
      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</Label>
      <div className="mt-1 flex flex-wrap gap-2 p-2.5 border rounded-lg bg-background border-border/80 min-h-[2.75rem] focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 text-muted-foreground px-2 py-0.5 rounded text-xs font-semibold border border-border/30"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-muted-foreground/60 hover:text-rose-500 transition-colors p-0.5"
              aria-label={`Remove ${tag}`}
            >
              <X size={10} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? "Type and press Enter..." : ""}
          className="flex-1 min-w-[120px] outline-none text-xs bg-transparent text-foreground placeholder:text-muted-foreground/50"
          disabled={value.length >= max}
        />
      </div>
      <p className="text-[10px] text-muted-foreground/60 leading-normal">{hint}</p>
      {error && <p className="text-xs text-rose-500 mt-1 font-medium">{error}</p>}
    </div>
  );
}

// ============================================================================
// HERO IMAGE UPLOADER COMPONENT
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
    <div className="space-y-1.5">
      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
        <span>Hero Showcase Image</span>
        <span className="text-[10px] text-muted-foreground/60 font-semibold lowercase">optional</span>
      </Label>
      <div className="mt-1">
        {value ? (
          <div className="relative inline-block border border-border bg-muted/20 p-2.5 rounded-xl">
            <img
              src={value}
              alt="Hero preview"
              className="rounded-lg border border-border/50 max-h-48 object-cover"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemove}
              className="mt-3 text-rose-500 hover:text-rose-600 hover:bg-rose-50/50 border-border font-semibold w-full cursor-pointer"
            >
              Remove Image
            </Button>
          </div>
        ) : (
          <label className="border-2 border-dashed border-border/80 dark:border-border/30 rounded-xl p-8 text-center hover:border-indigo-500/50 hover:bg-indigo-50/5 dark:hover:bg-indigo-950/5 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 group relative">
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleFileChange}
              disabled={uploading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:pointer-events-none"
            />
            <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <UploadCloud size={20} />
            </div>
            <div className="text-xs font-bold text-foreground mt-1">
              {uploading ? "Uploading file..." : "Upload screenshot image"}
            </div>
            <div className="text-[10px] text-muted-foreground">
              PNG, JPEG, WebP up to 5MB
            </div>
          </label>
        )}
        {error && (
          <p className="text-xs text-rose-500 mt-1 font-medium">{error}</p>
        )}
        <p className="text-[10px] text-muted-foreground/60 leading-normal mt-1.5">
          Upload a high-fidelity image representing your project homepage. This will serve as the preview card thumbnail.
        </p>
      </div>
    </div>
  );
}
