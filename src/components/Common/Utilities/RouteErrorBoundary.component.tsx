import { Component, type ErrorInfo } from 'react';

import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import type {
  Props,
  State,
} from '@typeDefs/components/Common/Utilities/RouteErrorBoundary.component.type';

class RouteErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Route crashed:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className='flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center'>
          <h1 className='text-xl font-semibold text-slate-800'>Something went wrong</h1>
          <p className='max-w-md text-sm text-slate-500'>{this.state.error.message}</p>
          <PrimaryButton onClick={() => window.location.assign('/')}>Back to home</PrimaryButton>
        </div>
      );
    }
    return this.props.children;
  }
}

export default RouteErrorBoundary;
