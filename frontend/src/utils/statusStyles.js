/**
 * Returns the CSS class for a given incident status.
 * @param {string} status - The status of the incident (e.g., 'Reportada', 'En Atencion')
 * @returns {string} - The CSS class name
 */
export const getStatusClass = (status) => {
    switch (status) {
        case 'Reportada': return 'status-badge status-reported';
        case 'En Atencion':
        case 'En atención': // Handle both casing cases found in code
            return 'status-badge status-attention';
        case 'Resuelta': return 'status-badge status-resolved';
        case 'Cerrada': return 'status-badge status-closed';
        default: return 'status-badge status-default';
    }
};

/**
 * Returns the CSS class for a given incident priority.
 * @param {string} priority - The priority of the incident (e.g., 'Alta', 'Media')
 * @returns {string} - The CSS class name
 */
export const getPriorityClass = (priority) => {
    return priority === 'Alta' ? 'status-badge priority-high' : 'status-badge priority-normal';
};
