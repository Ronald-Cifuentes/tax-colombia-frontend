#!/usr/bin/env sh
set -eu

: "${SONAR_TOKEN:?SONAR_TOKEN is required (export it before running this script)}"

SONAR_URL="${SONAR_URL:-http://localhost:9000}"
PROJECT_KEY="${PROJECT_KEY:-tax-colombia-frontend}"
BRANCH="${BRANCH:-$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo master)}"

curl -fsS -G "$SONAR_URL/api/measures/component" \
  -H "Authorization: Bearer $SONAR_TOKEN" \
  --data-urlencode "component=$PROJECT_KEY" \
  --data-urlencode "branch=$BRANCH" \
  --data-urlencode "metricKeys=software_quality_security_issues,software_quality_reliability_issues,software_quality_maintainability_issues,vulnerabilities,bugs,code_smells,open_issues,accepted_issues,security_hotspots,coverage,lines_to_cover,duplicated_lines_density,ncloc,alert_status" \
  | jq -r '
    .component.measures
    | map({(.metric): .value}) | add as $m
    | [
        "Security issues: "       + ($m.software_quality_security_issues       // $m.vulnerabilities       // "0"),
        "Reliability issues: "    + ($m.software_quality_reliability_issues    // $m.bugs                  // "0"),
        "Maintainability issues: "+ ($m.software_quality_maintainability_issues // $m.code_smells           // "0"),
        "Open issues total: "     + ($m.open_issues // "0"),
        "Accepted issues: "       + ($m.accepted_issues // "0"),
        "Security hotspots: "     + ($m.security_hotspots // "0"),
        "Coverage: "              + ($m.coverage // "n/a") + "%",
        "Lines to cover: "        + ($m.lines_to_cover // "n/a"),
        "Duplications: "          + ($m.duplicated_lines_density // "n/a") + "%",
        "Lines of code: "         + ($m.ncloc // "n/a"),
        "Quality gate: "          + ($m.alert_status // "n/a")
      ][]
  '
