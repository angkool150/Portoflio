import React from 'react'

class ErrorBoundary3D extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    componentDidCatch(error) {
        if (this.props.onError) {
            this.props.onError(error)
        }
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback ?? null
        }
        return this.props.children
    }
}

export default ErrorBoundary3D
