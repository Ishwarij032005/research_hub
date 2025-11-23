-- Research Portal Database Schema - Part 1: Core Structure

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE app_role AS ENUM ('admin', 'faculty', 'student', 'alumni');
CREATE TYPE submission_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE publication_type AS ENUM ('journal', 'conference', 'workshop', 'symposium');

-- Departments table
CREATE TABLE public.departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    role app_role NOT NULL DEFAULT 'student',
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    bio TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Papers table
CREATE TABLE public.papers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    abstract TEXT NOT NULL,
    summary TEXT,
    authors TEXT[] NOT NULL,
    guide TEXT,
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    year INTEGER NOT NULL,
    publication_date DATE,
    publication_type publication_type NOT NULL DEFAULT 'journal',
    conference TEXT,
    journal TEXT,
    venue TEXT,
    doi TEXT,
    external_link TEXT,
    pdf_path TEXT,
    certificate_path TEXT,
    uploader UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status submission_status NOT NULL DEFAULT 'pending',
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Events table
CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    organizer TEXT NOT NULL,
    venue TEXT NOT NULL,
    event_date DATE NOT NULL,
    year INTEGER NOT NULL,
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    certificate_path TEXT,
    uploader UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status submission_status NOT NULL DEFAULT 'pending',
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications table
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    type TEXT NOT NULL,
    payload JSONB,
    read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Departments
CREATE POLICY "Anyone can view departments"
ON public.departments FOR SELECT
USING (true);

CREATE POLICY "Admins can manage departments"
ON public.departments FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- RLS Policies for Profiles
CREATE POLICY "Authenticated users can view profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- RLS Policies for Papers
CREATE POLICY "Public can view approved papers"
ON public.papers FOR SELECT
USING (status = 'approved');

CREATE POLICY "Users can view own papers"
ON public.papers FOR SELECT
TO authenticated
USING (uploader = auth.uid());

CREATE POLICY "Admins can view all papers"
ON public.papers FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
);

CREATE POLICY "Faculty can view department pending papers"
ON public.papers FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() 
        AND p.role = 'faculty'
        AND p.department_id = papers.department_id
        AND papers.status = 'pending'
        AND EXISTS (
            SELECT 1 FROM public.profiles uploader_profile
            WHERE uploader_profile.id = papers.uploader
            AND uploader_profile.role = 'student'
        )
    )
);

CREATE POLICY "Users can insert own papers"
ON public.papers FOR INSERT
TO authenticated
WITH CHECK (uploader = auth.uid());

CREATE POLICY "Users can update own pending papers"
ON public.papers FOR UPDATE
TO authenticated
USING (uploader = auth.uid() AND status = 'pending');

-- RLS Policies for Events
CREATE POLICY "Public can view approved events"
ON public.events FOR SELECT
USING (status = 'approved');

CREATE POLICY "Users can view own events"
ON public.events FOR SELECT
TO authenticated
USING (uploader = auth.uid());

CREATE POLICY "Admins can view all events"
ON public.events FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
);

CREATE POLICY "Faculty can view department pending events"
ON public.events FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() 
        AND p.role = 'faculty'
        AND p.department_id = events.department_id
        AND events.status = 'pending'
        AND EXISTS (
            SELECT 1 FROM public.profiles uploader_profile
            WHERE uploader_profile.id = events.uploader
            AND uploader_profile.role = 'student'
        )
    )
);

CREATE POLICY "Users can insert own events"
ON public.events FOR INSERT
TO authenticated
WITH CHECK (uploader = auth.uid());

CREATE POLICY "Users can update own pending events"
ON public.events FOR UPDATE
TO authenticated
USING (uploader = auth.uid() AND status = 'pending');

-- RLS Policies for Notifications
CREATE POLICY "Users can view own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
ON public.notifications FOR UPDATE
TO authenticated
USING (user_id = auth.uid());

-- Storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('papers', 'papers', false, 20971520, ARRAY['application/pdf']),
    ('certificates', 'certificates', false, 20971520, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'])
ON CONFLICT (id) DO NOTHING;

-- Storage policies for papers bucket
CREATE POLICY "Authenticated users can upload papers"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'papers');

CREATE POLICY "Users can view own papers files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can view all papers files"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'papers' AND
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- Storage policies for certificates bucket
CREATE POLICY "Authenticated users can upload certificates"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'certificates');

CREATE POLICY "Users can view own certificates files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'certificates' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can view all certificates files"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'certificates' AND
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- Helper functions
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
        NEW.email,
        COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'student')
    );
    RETURN NEW;
END;
$$;

-- Trigger for new user profile creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Triggers for updated_at
CREATE TRIGGER update_departments_updated_at
    BEFORE UPDATE ON public.departments
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_papers_updated_at
    BEFORE UPDATE ON public.papers
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_events_updated_at
    BEFORE UPDATE ON public.events
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Seed departments
INSERT INTO public.departments (name, code) VALUES
    ('Computer Science and Engineering', 'CSE'),
    ('Electronics and Communication Engineering', 'ECE'),
    ('Mechanical Engineering', 'ME'),
    ('Civil Engineering', 'CE'),
    ('Information Technology', 'IT'),
    ('Electrical Engineering', 'EE')
ON CONFLICT (code) DO NOTHING;