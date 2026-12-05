@must-fail
Feature: Assertions on alerts and loading that must fail
  Each scenario asserts something that is not true on the demo site, at its last step.

  Scenario: An alert of another kind
    Fails with: Expected a danger alert "The tide gauge is back online.", but there is none.
    Given I am on "/notification.html"
    Then I should see a danger alert "The tide gauge is back online."

  Scenario: An alert that is shown
    Fails with: Expected no alert "The next survey", but it is shown.
    Given I am on "/notification.html"
    Then I should not see the alert "The next survey"

  Scenario: An alert without a delete button cannot be dismissed
    Fails with: Could not dismiss the alert "The next survey is on Monday.": it has no delete button.
    Given I am on "/notification.html"
    When I dismiss the alert "The next survey is on Monday."

  Scenario: An alert that is dismissible
    Fails with: Expected the alert "Storm warning" not to be dismissible, but it has a delete button.
    Given I am on "/notification.html"
    Then the alert "Storm warning" should not be dismissible

  Scenario: No spinner before the upload
    Fails with: Expected a loading spinner, but nothing is loading.
    Given I am on "/loading.html"
    Then I should see a loading spinner

  Scenario: A progress bar at another value
    Fails with: Expected the "Upload" progress bar to be at 50%, but it is at 0%.
    Given I am on "/loading.html"
    Then the "Upload" progress bar should be at 50%

  Scenario: A progress bar that is never filled
    Fails with: Expected the progress bar to reach 100%, but it is at 0%.
    Given I am on "/loading.html"
    Then the progress bar should reach 100%
