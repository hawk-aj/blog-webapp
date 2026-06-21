import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const BlogPost = () => {
  const { id } = useParams();
  const [blog, setBlog]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    axios.get(`/api/blogs/${id}`)
      .then(r => setBlog(r.data))
      .catch(e => { console.error('Error fetching blog:', e); setError(true); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  if (error || !blog) {
    return (
      <div className="section">
        <div className="container text-center">
          <h1 style={{ marginBottom: '1rem' }}>Blog Post Not Found</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            The blog post you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/blogs" className="btn btn-primary">
            <ArrowLeft size={18} /> Back to Blogs
          </Link>
        </div>
      </div>
    );
  }


  return (
    <div className="blog-post">
      <section className="section">
        <div className="container">

          {/* Back link */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
            <Link to="/blogs" style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              color: 'var(--accent-blue)', marginBottom: '2rem',
              fontSize: 'var(--t-sm)', fontWeight: 500
            }}>
              <ArrowLeft size={16} /> Back to Blogs
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
              <h1 style={{
                fontFamily: 'var(--font-display)', fontWeight: 400,
                fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', lineHeight: 1.2,
                marginBottom: '1.5rem', color: 'var(--text-primary)'
              }}>
                {blog.title}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: 'var(--t-sm)' }}>
                  <Calendar size={14} color="var(--text-muted)" />
                  {new Date(blog.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: 'var(--t-sm)' }}>
                  <Clock size={14} color="var(--text-muted)" />
                  8 min read
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
                {blog.tags.map((tag, i) => (
                  <span key={i} className="blog-tag">{tag}</span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div style={{
              maxWidth: '800px', margin: '0 auto',
              fontSize: '1.05rem', lineHeight: 1.85,
              color: 'var(--text-secondary)'
            }}
              className="blog-body"
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{blog.content || ''}</ReactMarkdown>
            </div>
          </motion.div>

          {/* About the Author */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <div style={{ maxWidth: '800px', margin: '4rem auto 0' }} className="card">
              <h3 style={{
                fontFamily: 'var(--font-primary)', fontWeight: 600,
                color: 'var(--text-primary)', marginBottom: '1rem'
              }}>
                About the Author
              </h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                Aarya Jha is a Data Engineer II at S&P Global, passionate about developing innovative AI/ML
                solutions. With expertise in machine learning, cloud technologies, and data engineering,
                he shares insights from his journey in data science and research.
              </p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link to="/about" className="btn btn-outline">Learn More About Me</Link>
                <Link to="/contact" className="btn btn-primary">Get In Touch</Link>
              </div>
            </div>
          </motion.div>

          {/* Continue Reading */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
          >
            <div style={{ maxWidth: '800px', margin: '4rem auto 0', textAlign: 'center' }}>
              <h3 style={{
                fontFamily: 'var(--font-primary)', fontWeight: 600,
                color: 'var(--text-primary)', marginBottom: '1.5rem'
              }}>
                Continue Reading
              </h3>
              <Link to="/blogs" className="btn btn-outline">View All Blog Posts</Link>
            </div>
          </motion.div>

        </div>
      </section>
    </div>
  );
};

export default BlogPost;
