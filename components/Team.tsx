import { Language } from '../App';
import { translations } from '../translations';

interface TeamProps {
  language: Language;
}

export function Team({ language }: TeamProps) {
  const t = translations[language].team;

  const teamMembers = [
    'https://images.unsplash.com/photo-1581093805071-a04e696db334?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBidXNpbmVzcyUyMHRlYW18ZW58MXx8fHwxNzY3NjcwOTU2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    'https://images.unsplash.com/photo-1758691736424-4b4273948341?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGV4ZWN1dGl2ZSUyMG1lZXRpbmd8ZW58MXx8fHwxNzY3NjE0NTM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-800">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="grid grid-cols-2 gap-4">
            {teamMembers.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`Team member ${index + 1}`}
                className="rounded-lg shadow-lg w-full h-64 object-cover"
              />
            ))}
          </div>

          <div>
            <h2 className="text-4xl mb-6 dark:text-white">
              {t.title}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
              {t.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
