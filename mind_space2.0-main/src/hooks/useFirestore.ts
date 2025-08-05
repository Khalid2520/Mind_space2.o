import { useState, useEffect } from 'react';

export interface QueryConstraint {
  field: string;
  operator: string;
  value: any;
}

export function useMongoDB<T>(
  collectionName: string,
  constraints: QueryConstraint[] = []
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Build query object from constraints
        const query: any = {};
        constraints.forEach(constraint => {
          switch (constraint.operator) {
            case '==':
              query[constraint.field] = constraint.value;
              break;
            case '!=':
              query[constraint.field] = { $ne: constraint.value };
              break;
            case '>':
              query[constraint.field] = { $gt: constraint.value };
              break;
            case '<':
              query[constraint.field] = { $lt: constraint.value };
              break;
            case '>=':
              query[constraint.field] = { $gte: constraint.value };
              break;
            case '<=':
              query[constraint.field] = { $lte: constraint.value };
              break;
            case 'in':
              query[constraint.field] = { $in: constraint.value };
              break;
            case 'not-in':
              query[constraint.field] = { $nin: constraint.value };
              break;
            default:
              query[constraint.field] = constraint.value;
          }
        });

        // For now, we'll use a simple fetch approach
        // In a real application, you'd have an API endpoint
        const response = await fetch(`/api/${collectionName}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query })
        });

        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }

        const result = await response.json();
        setData(result);
        setLoading(false);
      } catch (err) {
        console.error('MongoDB error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setLoading(false);
      }
    };

    fetchData();
    
    // For real-time updates, you would implement WebSocket or Server-Sent Events
    // For now, we'll use polling every 5 seconds
    const interval = setInterval(fetchData, 5000);
    
    return () => clearInterval(interval);
  }, [collectionName, JSON.stringify(constraints)]);

  return { data, loading, error };
}