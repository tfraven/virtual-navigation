import React from 'react';
import { Award, Users, BookOpen, Leaf, Calendar, MapPin } from 'lucide-react';

const About = () => {
  const milestones = [
    {
      year: '1977',
      title: 'University Established',
      description: 'Sindh Agriculture University was founded to advance agricultural education and research in Pakistan.'
    },
    {
      year: '1980',
      title: 'First Graduation',
      description: 'The first batch of agricultural engineers and scientists graduated from SAU.'
    },
    {
      year: '1995',
      title: 'Research Excellence',
      description: 'Established state-of-the-art research facilities and laboratories for advanced agricultural research.'
    },
    {
      year: '2010',
      title: 'Digital Transformation',
      description: 'Introduced modern computer labs and digital learning resources for students.'
    },
    {
      year: '2024',
      title: 'Virtual Campus Tour',
      description: 'Launched innovative virtual campus tour system to showcase our facilities worldwide.'
    }
  ];

  const achievements = [
    {
      icon: <Award className="w-8 h-8" />,
      title: 'Academic Excellence',
      description: 'Recognized as one of the leading agricultural universities in Pakistan with numerous national and international accolades.'
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Distinguished Alumni',
      description: 'Our graduates hold key positions in agriculture, research institutions, and government agencies across the world.'
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: 'Research Innovation',
      description: 'Published over 1000+ research papers in international journals, contributing to global agricultural knowledge.'
    },
    {
      icon: <Leaf className="w-8 h-8" />,
      title: 'Sustainable Agriculture',
      description: 'Leading research in sustainable farming practices, climate-resilient crops, and environmental conservation.'
    }
  ];

  const stats = [
    { number: '15,000+', label: 'Students', description: 'Currently enrolled' },
    { number: '500+', label: 'Faculty', description: 'Expert professors & researchers' },
    { number: '40+', label: 'Programs', description: 'Undergraduate & graduate' },
    { number: '47', label: 'Years', description: 'Of educational excellence' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 about-page">
      {/* Hero Section */}
      <section className="hero-section bg-gradient-to-r from-green-600 to-green-700 text-white py-16 md:py-24 relative overflow-hidden flex items-center justify-center">
  <div className="hero-bg-pattern absolute inset-0"></div>
  <div className="container relative z-10 flex flex-col items-center text-center">
    <h1 className="hero-title text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
      About Sindh Agriculture University
    </h1>
    <p className="hero-subtitle text-xl md:text-2xl text-green-100 leading-relaxed max-w-3xl mx-auto">
      Pioneering agricultural education, research, and innovation since 1977. 
      Nurturing the next generation of agricultural scientists and engineers 
      to feed the world sustainably.
    </p>
  </div>
</section>

      {/* Stats Section */}
      <section className="py-16 md:py-20 bg-white">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="stats-card text-center group">
                <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-green-600 mb-2 stat-number">
                  {stat.number}
                </div>
                <div className="text-lg md:text-xl font-semibold text-gray-800 mb-1">
                  {stat.label}
                </div>
                <div className="text-sm md:text-base text-gray-600">
                  {stat.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="mission-vision-content">
              <h2 className="section-title text-3xl md:text-4xl font-bold text-gray-800 mb-8">
                Our Mission & Vision
              </h2>
              
              <div className="space-y-8">
                <div className="card mission-card">
                  <h3 className="text-xl md:text-2xl font-semibold text-green-600 mb-4">Mission</h3>
                  <p className="text-gray-700 leading-relaxed text-base md:text-lg">
                    To provide quality education, conduct innovative research, and offer 
                    extension services in agriculture and allied fields, contributing to 
                    food security, rural development, and sustainable agricultural practices 
                    in Pakistan and beyond.
                  </p>
                </div>

                <div className="card vision-card">
                  <h3 className="text-xl md:text-2xl font-semibold text-green-600 mb-4">Vision</h3>
                  <p className="text-gray-700 leading-relaxed text-base md:text-lg">
                    To be a world-class center of excellence in agricultural education, 
                    research, and innovation, producing skilled professionals who will 
                    lead the transformation of agriculture for sustainable development 
                    and global food security.
                  </p>
                </div>
              </div>
            </div>

            <div className="mission-image-container">
              <img
                src="https://images.pexels.com/photos/1595391/pexels-photo-1595391.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Agricultural Research"
                className="rounded-2xl shadow-lg w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="py-16 md:py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="section-title text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
              Our Achievements
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto">
              Decades of excellence in agricultural education, research, and community service
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
            {achievements.map((achievement, index) => (
              <div key={index} className="card achievement-card">
                <div className="achievement-icon text-green-600 mb-6">
                  {achievement.icon}
                </div>
                <h3 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
                  {achievement.title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-base md:text-lg">
                  {achievement.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* History Timeline */}
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="section-title text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
              Our Journey
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto">
              Key milestones in our 47-year history of educational excellence
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {milestones.map((milestone, index) => (
              <div key={index} className="timeline-item flex gap-6 md:gap-8 mb-12 md:mb-16 last:mb-0">
                <div className="flex flex-col items-center">
                  <div className="timeline-year w-12 h-12 md:w-16 md:h-16 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm md:text-base">
                    {milestone.year.slice(-2)}
                  </div>
                  {index !== milestones.length - 1 && (
                    <div className="w-px h-16 md:h-20 bg-green-300 mt-4 timeline-line"></div>
                  )}
                </div>
                <div className="flex-1 pb-8">
                  <div className="card milestone-card">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                      <span className="text-sm md:text-base font-semibold text-green-600">{milestone.year}</span>
                    </div>
                    <h3 className="text-lg md:text-xl font-semibold text-gray-800 mb-3">
                      {milestone.title}
                    </h3>
                    <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                      {milestone.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="py-16 md:py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="section-title text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
              Visit Our Campus
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto">
              Located in the heart of Sindh province, our beautiful campus welcomes students from around the world
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="space-y-8 campus-info">
              <div className="flex items-start gap-4 md:gap-6">
                <MapPin className="w-6 h-6 md:w-8 md:h-8 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg md:text-xl font-semibold text-gray-800 mb-3">Address</h3>
                  <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                    Sindh Agriculture University<br />
                    Tandojam, Hyderabad<br />
                    Sindh 70060, Pakistan
                  </p>
                </div>
              </div>

              <div className="card campus-highlights bg-green-50 border border-green-200">
                <h4 className="font-semibold text-green-800 mb-4 text-lg md:text-xl">Campus Highlights</h4>
                <ul className="text-green-700 space-y-2 text-sm md:text-base">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    1,000+ acre sprawling campus
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    State-of-the-art research facilities
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    Modern hostels and recreational facilities
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    Extensive agricultural fields and greenhouses
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    Well-equipped libraries and computer labs
                  </li>
                </ul>
              </div>
            </div>

            <div className="campus-image-container">
              <img
                src="https://images.pexels.com/photos/207692/pexels-photo-207692.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="SAU Campus"
                className="rounded-2xl shadow-lg w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
