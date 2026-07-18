import React from 'react';
import { PlusSquare, Stethoscope, TestTube, Pill, Activity, MapPin, Phone, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface EntityCardProps {
  item: {
    id: string;
    name: string;
    type: string;
    desc: string;
    address: string;
    phone: string;
    image?: string;
  };
  href?: string;
}

export default function EntityCard({ item, href }: EntityCardProps) {
  const router = useRouter();

  const getIcon = () => {
    switch (item.type) {
      case 'Doctor': return <Stethoscope className="h-6 w-6 text-teal-600" />;
      case 'Laboratory': return <TestTube className="h-6 w-6 text-purple-600" />;
      case 'Pharmacy': return <Pill className="h-6 w-6 text-pink-600" />;
      case 'Radiology': return <Activity className="h-6 w-6 text-indigo-600" />;
      case 'Hospital':
      default: return <PlusSquare className="h-6 w-6 text-violet-600" />;
    }
  };

  const getBgColor = () => {
    switch (item.type) {
      case 'Doctor': return 'bg-teal-50';
      case 'Laboratory': return 'bg-purple-50';
      case 'Pharmacy': return 'bg-pink-50';
      case 'Radiology': return 'bg-indigo-50';
      case 'Hospital':
      default: return 'bg-violet-50';
    }
  };

  const handleCardClick = () => {
    if (href) {
      router.push(href);
    }
  };

  return (
    <div 
      onClick={handleCardClick}
      className={`bg-white p-6 rounded-2xl shadow-sm hover:shadow-md border border-slate-200 flex flex-col md:flex-row items-start md:items-center gap-6 transition-all w-full group ${href ? 'cursor-pointer' : ''}`}
    >
      
      {/* Logo/Icon */}
      <div className="shrink-0">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover border border-slate-100 shadow-sm" />
        ) : (
          <div className={`${getBgColor()} w-20 h-20 md:w-24 md:h-24 rounded-xl flex items-center justify-center shadow-sm`}>
            {React.cloneElement(getIcon() as React.ReactElement<{className?: string}>, { className: 'h-10 w-10 text-current' })}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-slate-800 text-xl truncate mb-1 group-hover:text-violet-600 transition-colors" title={item.name}>{item.name}</h3>
        <p className="text-sm text-slate-500 font-medium mb-3">{item.desc}</p>
        
        <div className="flex flex-col gap-2 text-sm text-slate-600">
          <div className="flex items-start gap-2 bg-slate-50/50 p-2 rounded-lg border border-slate-100">
            <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-violet-500" />
            <span title={item.address || 'N/A'}>{item.address || 'Location not specified'}</span>
          </div>
          {item.phone && (
            <div className="flex items-center gap-2 bg-slate-50/50 p-2 rounded-lg border border-slate-100 w-max">
              <Phone className="h-4 w-4 shrink-0 text-teal-500" />
              <span className="font-medium text-slate-700">{item.phone}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-row md:flex-col gap-3 w-full md:w-auto mt-4 md:mt-0 shrink-0">
        {item.phone && (
          <a 
            href={`tel:${item.phone}`} 
            onClick={(e) => e.stopPropagation()}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-50 to-emerald-50 hover:from-teal-100 hover:to-emerald-100 border border-teal-200 text-teal-700 font-bold rounded-xl transition-all shadow-sm hover:shadow-teal-100"
          >
            <Phone className="h-4 w-4" />
            <span>Call Now</span>
          </a>
        )}
        
        {href && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              router.push(href);
            }}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all shadow-md shadow-violet-200 hover:shadow-lg hover:shadow-violet-300 hover:-translate-y-0.5"
          >
            <span>{item.type === 'Hospital' ? 'View Doctors' : item.type === 'Doctor' ? 'Book Appointment' : 'View Details'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
