import { Link } from 'react-router-dom';
import { MapPin, Users, BookOpen, Award, Play, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const features = [
    {
      icon: <MapPin className="w-8 h-8" />,
      title: 'Interactive Campus Map',
      description: 'Explore our beautiful campus with an interactive map featuring 360° views of key locations.'
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Virtual Guided Tours',
      description: 'Take guided virtual tours of departments, hostels, libraries, and recreational facilities.'
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: 'Detailed Information',
      description: 'Access comprehensive information about facilities, departments, and campus services.'
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: 'Excellence in Agriculture',
      description: 'Discover our world-class agricultural programs and state-of-the-art research facilities.'
    }
  ];

  const stats = [
    { number: '15,000+', label: 'Students' },
    { number: '500+', label: 'Faculty Members' },
    { number: '40+', label: 'Departments' },
    { number: '47', label: 'Years of Excellence' }
  ];

  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupLoading(true);
    setSignupError('');
    setSignupSuccess('');
    try {
      // Call backend register API
      const res = await import('../services/api').then(m => m.authAPI.register({
        name: form.name,
        email: form.email,
        password: form.password
      }));
      // On success, log the user in
      const loginRes = await login(form.email, form.password);
      if (loginRes.success) {
        setSignupSuccess('Signup successful! Welcome.');
      } else {
        setSignupError('Signup succeeded but login failed. Please try logging in.');
      }
    } catch (err) {
      setSignupError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setSignupLoading(false);
    }
  };

  return (
    <div className="min-h-screen home-page">
      {/* Hero Section */}
      <section className="relative h-[90vh] md:h-screen w-full overflow-hidden hero-fullwidth no-top-gap">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/207692/pexels-photo-207692.jpeg?auto=compress&cs=tinysrgb&w=1600"
            alt="SAU Campus"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center items-center text-center h-full px-6 fade-in-up">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight text-white mb-6 animate-slide-down">
            Welcome to
            <span className="block text-yellow-300">Sindh Agriculture University</span>
          </h1>
          <p className="text-lg md:text-2xl text-green-100 mb-8 max-w-2xl animate-fade-in">
            Experience our beautiful campus through an immersive virtual tour.
            Explore state-of-the-art facilities, lush green spaces, and vibrant student life.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 animate-bounce-in">
            <Link
              to="/campus-map"
              className="btn btn-secondary flex items-center gap-2 text-lg px-8 py-4"
            >
              <Play className="w-5 h-5" />
              Start Virtual Tour
            </Link>
            <Link
              to="/about"
              className="btn btn-outline flex items-center gap-2 text-lg px-8 py-4"
            >
              Learn More
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>


      {/* Signup Section */}
      {/* Signup Section */}
      <section className="signup-section compact-section">
        <div className="container max-w-lg mx-auto">
          {user ? (
            <div className="signup-box">
              <h2 className="signup-title">Welcome, {user.name}!</h2>
              <p className="signup-text">
                You are now signed in. Enjoy exploring the campus!
              </p>
            </div>
          ) : null}
        </div>
      </section>


      {/* Stats Section */}
      <section className="py-12 bg-white w-full compact-section">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center transform transition-transform duration-700 hover:scale-105"
              >
                {/* Animated number */}
                <div
                  className="text-3xl md:text-4xl font-bold text-green-600 mb-2 animate-pulse"
                >
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Features Section */}
      <section className="features-section compact-section">
        <div className="features-container">
          {/* Heading */}
          <div className="features-heading">
            <h2>Explore Our Virtual Campus</h2>
            <p>
              Our virtual campus tour offers an immersive experience that brings you closer
              to the SAU community and helps you discover everything our university has to offer.
            </p>
          </div>

          {/* Features Grid */}
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Campus Highlights */}
      <section className="campus-section compact-section">
        <div className="campus-container">
          {/* Heading */}
          <div className="campus-heading">
            <h2>Campus Highlights</h2>
            <p>
              Discover the key areas of our campus that make SAU a premier destination for agricultural education.
            </p>
          </div>

          {/* Grid */}
          <div className="campus-grid">
            <div className="campus-card">
              <img
                src="https://images.pexels.com/photos/159775/library-books-bookshelves-159775.jpeg?auto=compress&cs=tinysrgb&w=500"
                alt="Central Library"
              />
              <div className="card-body">
                <h3>Central Library</h3>
                <p>Our state-of-the-art library with over 100,000 books and digital resources.</p>
                <Link to="/location/library">Explore Library <ArrowRight className="w-4 h-4" /></Link>
              </div>
            </div>

            <div className="campus-card">
              <img
                src="https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg?auto=compress&cs=tinysrgb&w=500"
                alt="Computer Lab"
              />
              <div className="card-body">
                <h3>Computer Labs</h3>
                <p>Modern computer laboratories equipped with latest technology and software.</p>
                <Link to="/location/computer-lab">Visit Labs <ArrowRight className="w-4 h-4" /></Link>
              </div>
            </div>

            <div className="campus-card">
              <img
                src="https://images.pexels.com/photos/1595391/pexels-photo-1595391.jpeg?auto=compress&cs=tinysrgb&w=500"
                alt="Research Fields"
              />
              <div className="card-body">
                <h3>Research Fields</h3>
                <p>Extensive agricultural research fields for practical learning and experimentation.</p>
                <Link to="/location/research-fields">View Fields <ArrowRight className="w-4 h-4" /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section compact-section">
        <div className="cta-container">
          <h2>Ready to Explore Our Campus?</h2>
          <p>
            Take the first step towards your agricultural education journey.
            Start your virtual tour now and discover what makes SAU special.
          </p>
          <Link
            to="/campus-map"
            className="btn"
          >
            <Play className="w-5 h-5" />
            Begin Virtual Tour
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;