# GitHub Actions CI/CD Pipeline Guide

## Overview

This guide provides comprehensive documentation for the GitHub Actions CI/CD pipeline implemented for the Romantic Companion AI project. The pipeline provides automated testing, security scanning, performance monitoring, and deployment capabilities.

## Pipeline Architecture

### Workflow Structure

Our CI/CD pipeline consists of four primary workflows designed for different validation levels:

```mermaid
graph TD
    A[Developer Push] --> B[Fast Feedback Workflow]
    C[Pull Request] --> D[Comprehensive Testing Workflow]
    E[Main Branch Push] --> F[Deployment Workflow]
    G[Nightly Schedule] --> H[Extended Testing Workflow]
    
    B --> I[Lint & Format]
    B --> J[Unit Tests]
    B --> K[Security Scan]
    
    D --> L[Full Test Suite]
    D --> M[Integration Tests]
    D --> N[E2E Tests]
    D --> O[Performance Tests]
    
    F --> P[Pre-deployment Validation]
    F --> Q[Build Artifacts]
    F --> R[Deploy to Staging]
    F --> S[Deploy to Production]
    
    H --> T[Extended Unit Tests]
    H --> U[Stress Testing]
    H --> V[Deep Security Scan]
    H --> W[Performance Baseline]
```

## Workflows Reference

### 1. Fast Feedback Workflow

**File**: `.github/workflows/fast-feedback.yml`
**Purpose**: Quick validation for immediate developer feedback
**Triggers**: Push to any branch, Pull Request
**Duration**: ~5 minutes

#### Components:
- **Lint and Format Check**: Black, Flake8, isort, MyPy validation
- **Backend Unit Tests**: Parallel execution across core, api, and new unit tests
- **Frontend Unit Tests**: Component and service test validation
- **Security Scan**: Dependency vulnerability scanning

#### Usage:
```bash
# Automatically triggered on:
git push origin feature-branch
gh pr create --title "New Feature"
```

### 2. Comprehensive Testing Workflow

**File**: `.github/workflows/comprehensive-test.yml`
**Purpose**: Complete validation before merge to main/develop
**Triggers**: Pull Request to main/develop branches
**Duration**: ~15 minutes

#### Components:
- **Backend Unit Tests**: 4 parallel categories (core-engines, api-routes, new-implementations, data-models)
- **Backend Integration Tests**: API and WebSocket integration validation
- **Performance Tests**: Backend performance benchmarking
- **Frontend Tests**: Unit, integration, and accessibility testing
- **E2E Tests**: Full user workflow validation with Playwright
- **Security Scan**: Comprehensive vulnerability assessment

#### Coverage Requirements:
- Minimum 80% overall coverage
- Coverage reporting via Codecov
- Coverage trend monitoring

### 3. Deployment Workflow

**File**: `.github/workflows/deployment.yml`
**Purpose**: Production deployment with comprehensive validation
**Triggers**: Push to main branch, Manual workflow dispatch
**Duration**: ~20 minutes

#### Validation Gates:
- **Pre-deployment Validation**: Full test suite execution
- **Coverage Validation**: 80% coverage threshold enforcement
- **Security Validation**: Critical security issue detection
- **Performance Validation**: Performance regression detection

#### Deployment Process:
1. **Build Artifacts**: Frontend build and backend packaging
2. **Staging Deployment**: Deploy to staging environment
3. **Smoke Tests**: Staging environment validation
4. **Production Deployment**: Conditional production deployment
5. **Health Checks**: Production health validation

### 4. Nightly Extended Testing Workflow

**File**: `.github/workflows/nightly-tests.yml`
**Purpose**: Comprehensive extended testing overnight
**Triggers**: Daily at 2:00 AM UTC, Manual dispatch
**Duration**: ~2-3 hours

#### Extended Testing:
- **Extended Unit Tests**: Deep component validation across 6 categories
- **Stress Testing**: Concurrent user simulation and memory analysis
- **Deep Security Scan**: Comprehensive vulnerability assessment
- **Performance Baseline**: Performance benchmark establishment

## Development Workflow

### Standard Development Process

1. **Create Feature Branch**:
   ```bash
   git checkout -b feature/new-functionality
   ```

2. **Develop and Commit**:
   ```bash
   git add .
   git commit -m "feat: implement new functionality"
   git push origin feature/new-functionality
   ```
   - **Triggers**: Fast Feedback Workflow automatically

3. **Create Pull Request**:
   ```bash
   gh pr create --title "Add new functionality" --body "Description of changes"
   ```
   - **Triggers**: Comprehensive Testing Workflow

4. **Review and Merge**:
   ```bash
   gh pr merge --squash
   ```
   - **Triggers**: Deployment Workflow on main branch

### Quality Gates

#### Merge Requirements
- ✅ Fast Feedback Workflow passes
- ✅ Comprehensive Testing Workflow passes
- ✅ Code review approval
- ✅ Coverage threshold maintained (80%)
- ✅ No critical security issues

#### Deployment Requirements
- ✅ All tests pass
- ✅ Coverage ≥ 80%
- ✅ Security scan passes
- ✅ Performance validation passes

## Environment Configuration

### Python Environment
```yaml
Python Version: 3.10+
Package Manager: uv
Virtual Environment: .venv
Dependencies: requirements.txt
```

### Node.js Environment
```yaml
Node.js Version: 18+
Package Manager: npm
Dependencies: frontend/package.json
Frontend Build: npm run build
```

### Service Dependencies
```yaml
Redis: 7-alpine (caching and sessions)
PostgreSQL: 15-alpine (primary database)
MongoDB: 6.0 (document storage) - if needed
```

## Testing Strategy

### Test Categories

#### Unit Tests
- **Location**: `tests/unit/`
- **Purpose**: Isolated component testing
- **Execution**: Parallel across multiple categories
- **Coverage**: Individual component validation

#### Integration Tests
- **Location**: `tests/integration/`
- **Purpose**: Cross-component validation
- **Services**: Redis, PostgreSQL required
- **Scope**: API endpoints, WebSocket connections

#### Performance Tests
- **Location**: `tests/performance/`
- **Purpose**: Performance benchmarking
- **Metrics**: Response time, memory usage, throughput
- **Baselines**: Automated baseline establishment

#### End-to-End Tests
- **Location**: `frontend/tests/e2e/`
- **Tool**: Playwright
- **Browsers**: Chromium, Firefox, WebKit
- **Scope**: Complete user workflows

### Coverage Requirements

#### Coverage Thresholds
- **Overall Coverage**: ≥ 80%
- **New Code Coverage**: ≥ 90%
- **Critical Components**: ≥ 95%

#### Coverage Reporting
- **Format**: XML, HTML, and terminal reports
- **Integration**: Codecov for trend analysis
- **Enforcement**: Automatic failure on regression

## Security Integration

### Security Tools

#### Dependency Scanning
- **Python**: Safety, pip-audit
- **Node.js**: npm audit
- **Frequency**: Every workflow run

#### Static Analysis
- **Python**: Bandit (security), MyPy (type safety)
- **Advanced**: Semgrep for comprehensive rules
- **Custom**: Pattern-based secret detection

#### License Compliance
- **Tool**: license-checker for Node.js dependencies
- **Validation**: Automated license compliance checking

### Security Gates

#### Vulnerability Thresholds
- **Critical**: Block deployment
- **High**: Require review
- **Medium**: Monitor and report
- **Low**: Track for future resolution

## Performance Monitoring

### Performance Metrics

#### Response Time Monitoring
- **Target**: P95 < 200ms for API endpoints
- **Measurement**: pytest-benchmark for Python
- **Alerting**: Regression detection >20%

#### Memory Usage Tracking
- **Monitoring**: Memory profiler integration
- **Thresholds**: Maximum growth limits
- **Detection**: Memory leak identification

#### Resource Utilization
- **CPU**: Process CPU usage monitoring
- **Memory**: RSS and heap usage tracking
- **I/O**: Database and cache operation metrics

### Performance Baselines

#### Baseline Establishment
- **Frequency**: Nightly performance baseline runs
- **Storage**: JSON benchmark artifacts
- **Trending**: Historical performance analysis

## Troubleshooting Guide

### Common Issues

#### 1. Test Failures

**Symptom**: Unit tests failing in CI but passing locally
**Causes**:
- Environment differences
- Missing dependencies
- Service unavailability

**Solutions**:
```bash
# Check environment setup
export PYTHONPATH=$PWD
export TEST_ENV=github_actions

# Verify service health
docker ps  # Check service containers
redis-cli ping  # Test Redis connectivity
pg_isready -U test_user -d test_db  # Test PostgreSQL
```

#### 2. Coverage Issues

**Symptom**: Coverage below threshold
**Causes**:
- Missing test files
- Untested code paths
- Coverage configuration issues

**Solutions**:
```bash
# Run coverage locally
pytest --cov=src --cov-report=html tests/
open htmlcov/index.html  # Review coverage report

# Check coverage configuration
cat .coveragerc  # Verify coverage settings
```

#### 3. Security Scan Failures

**Symptom**: Security scans detecting vulnerabilities
**Causes**:
- Outdated dependencies
- Security misconfigurations
- False positives

**Solutions**:
```bash
# Update dependencies
uv pip install --upgrade safety
safety check  # Run locally

# Review specific issues
safety check --json | jq '.vulnerabilities'
```

#### 4. Performance Regression

**Symptom**: Performance tests exceeding thresholds
**Causes**:
- Code changes affecting performance
- Resource constraints
- External service delays

**Solutions**:
```bash
# Profile performance locally
python -m pytest tests/performance/ --benchmark-compare-fail=mean:10%

# Check resource usage
htop  # Monitor CPU and memory
```

### Debugging Workflows

#### Viewing Workflow Logs
1. Navigate to GitHub Actions tab
2. Select failed workflow run
3. Expand failed job for detailed logs
4. Download artifacts for further analysis

#### Local Reproduction
```bash
# Reproduce test environment locally
uv venv
source .venv/bin/activate
uv pip install -r requirements.txt

# Run specific test category
PYTHONPATH=$PWD python -m pytest tests/unit/test_specific.py -v

# Run with same configuration as CI
export DATABASE_URL="postgresql://test_user:test_password@localhost:5432/test_db"
export REDIS_URL="redis://localhost:6379/0"
```

## Workflow Maintenance

### Regular Maintenance Tasks

#### Weekly Tasks
- Review failed workflows and investigate root causes
- Monitor coverage trends and address declining coverage
- Update security vulnerability findings
- Check performance baselines for regressions

#### Monthly Tasks
- Update dependencies and security tools
- Review and optimize workflow performance
- Update documentation based on workflow changes
- Analyze workflow execution metrics

#### Quarterly Tasks
- Comprehensive workflow performance review
- Security tool evaluation and updates
- Architecture review for scalability
- Cost optimization analysis

### Updating Workflows

#### Adding New Tests
1. Create test files in appropriate directory
2. Tests automatically discovered by dynamic discovery
3. Update test categorization if needed
4. Verify parallel execution works correctly

#### Modifying Configuration
1. Update workflow files in `.github/workflows/`
2. Test changes on feature branch first
3. Monitor for performance impact
4. Update documentation accordingly

#### Adding New Dependencies
1. Update `requirements.txt` for Python dependencies
2. Update `frontend/package.json` for Node.js dependencies
3. Update workflow dependency installation steps
4. Update caching keys if necessary

## Best Practices

### Development Best Practices

#### Commit Messages
```bash
# Use conventional commit format
git commit -m "feat: add new user authentication"
git commit -m "fix: resolve memory leak in conversation manager"
git commit -m "test: add unit tests for personality adaptation"
```

#### Test Writing
- Write tests before implementing features (TDD)
- Ensure tests are isolated and independent
- Use meaningful test names and descriptions
- Mock external dependencies appropriately

#### Code Quality
- Follow project coding standards
- Maintain high test coverage (>90% for new code)
- Use type hints and documentation
- Regular code reviews before merging

### CI/CD Best Practices

#### Workflow Optimization
- Keep workflows focused and efficient
- Use appropriate caching strategies
- Minimize workflow execution time
- Monitor resource usage and costs

#### Security Practices
- Never commit secrets or credentials
- Use GitHub Secrets for sensitive configuration
- Regularly update security scanning tools
- Monitor security advisories for dependencies

#### Performance Monitoring
- Establish performance baselines early
- Monitor for performance regressions
- Optimize resource-intensive operations
- Use appropriate test timeouts

## Advanced Usage

### Manual Workflow Triggers

#### Triggering Specific Workflows
```bash
# Trigger deployment workflow manually
gh workflow run deployment.yml

# Trigger with specific environment
gh workflow run deployment.yml -f environment=staging

# Trigger nightly tests during development
gh workflow run nightly-tests.yml -f test_depth=comprehensive
```

#### Custom Test Execution
```bash
# Run specific test category
gh workflow run comprehensive-test.yml -f test_category=performance

# Run with specific configuration
gh workflow run fast-feedback.yml -f skip_frontend=true
```

### Integration with External Tools

#### Monitoring Integration
- **Prometheus**: Metrics collection from performance tests
- **Grafana**: Performance trend visualization
- **Slack**: Workflow notification integration

#### Security Integration
- **GitHub Security**: Automated security advisory integration
- **Codecov**: Coverage trend analysis and reporting
- **Snyk**: Advanced dependency vulnerability scanning

## Support and Resources

### Getting Help

#### Internal Resources
- **Documentation**: This guide and inline workflow comments
- **Team Support**: Contact development team for workflow issues
- **GitHub Actions Logs**: Detailed execution logs for debugging

#### External Resources
- **GitHub Actions Documentation**: https://docs.github.com/en/actions
- **pytest Documentation**: https://docs.pytest.org/
- **Playwright Documentation**: https://playwright.dev/

### Contributing to Pipeline

#### Workflow Improvements
1. Identify improvement opportunity
2. Create feature branch for workflow changes
3. Test changes thoroughly
4. Document changes and update this guide
5. Submit pull request with detailed description

#### Reporting Issues
1. Check existing GitHub issues for duplicates
2. Provide detailed reproduction steps
3. Include relevant workflow logs
4. Tag with appropriate labels

---

This guide provides comprehensive coverage of the GitHub Actions CI/CD pipeline. For additional questions or support, please refer to the project documentation or contact the development team.