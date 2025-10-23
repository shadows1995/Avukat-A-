import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    title?: string;
    actions?: React.ReactNode;
    // FIX: Add onClick prop to allow cards to be clickable.
    onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className, title, actions, onClick }) => {
    return (
        <div className={`bg-surface rounded-lg shadow-md overflow-hidden ${className}`} onClick={onClick}>
            {(title || actions) && (
                 <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
                    {title && <h3 className="text-lg leading-6 font-medium text-gray-900">{title}</h3>}
                    {actions && <div className="flex items-center space-x-2">{actions}</div>}
                </div>
            )}
            <div className="p-4 sm:p-6">
                {children}
            </div>
        </div>
    );
};

export default Card;
