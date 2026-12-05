@must-fail
Feature: Assertions on dialogs and drop-down menus that must fail
  Each scenario asserts something that is not true on the demo site, at its last step.

  Scenario: A dialog that does not exist
    Fails with: Expected a dialog "Settings" on the page, but there is none.
    Given I am on "/modal.html"
    When I open the "Settings" dialog

  Scenario: A closed dialog is not shown
    Fails with: Expected the "New note" dialog to be shown now, but it is not shown
    Given I am on "/modal.html"
    Then the "New note" dialog should be shown

  Scenario: An open dialog is not closed
    Fails with: Expected the "New note" dialog to be closed now, but it is shown
    Given I am on "/modal.html"
    When I open the "New note" dialog
    Then the "New note" dialog should not be shown

  Scenario: A dialog the page keeps open
    Fails with: Expected the "Close the gate?" dialog to be closed now, but it is shown
    Given I am on "/modal.html"
    When I open the "Close the gate?" dialog
    And I click outside the "Close the gate?" dialog
    Then the "Close the gate?" dialog should not be shown

  Scenario: A dialog without a close button
    Fails with: Could not close the "Close the gate?" dialog: it has no close button
    Given I am on "/modal.html"
    When I open the "Close the gate?" dialog
    And I close the "Close the gate?" dialog

  Scenario: A text the dialog does not show
    Fails with: Expected the "New note" dialog to show "Delete everything", but it does not.
    Given I am on "/modal.html"
    When I open the "New note" dialog
    Then the "New note" dialog should show "Delete everything"

  Scenario: Escape in a closed dialog
    Fails with: Could not press Escape in the "New note" dialog: it is not shown
    Given I am on "/modal.html"
    When I press Escape in the "New note" dialog

  Scenario: A click outside a closed dialog
    Fails with: Could not click outside the "New note" dialog: it is not shown
    Given I am on "/modal.html"
    When I click outside the "New note" dialog

  Scenario: A button the dialog does not have
    Fails with: Expected the "Publish" button of the "New note" dialog to click, but there is none.
    Given I am on "/modal.html"
    When I open the "New note" dialog
    And I press "Publish" in the "New note" dialog

  Scenario: A dialog is still shown
    Fails with: Expected no dialog to be shown, but "New note" is.
    Given I am on "/modal.html"
    When I open the "New note" dialog
    Then no dialog should be shown

  Scenario: An item the menu does not have
    Fails with: Expected an item "Ebb" in the "Tide" drop-down menu, but there is none.
    Given I am on "/dropdown.html"
    When I choose "Ebb" from the "Tide" drop-down menu

  Scenario: A disabled item cannot be chosen
    Fails with: Could not choose "King tide" from the "Tide" drop-down menu: the item is disabled.
    Given I am on "/dropdown.html"
    When I choose "King tide" from the "Tide" drop-down menu

  Scenario: An item that is not active
    Fails with: Expected "Neap" to be active in the "Tide" drop-down menu, but it is not active.
    Given I am on "/dropdown.html"
    Then "Neap" should be active in the "Tide" drop-down menu

  Scenario: A menu drawn open whose button says it is closed
    Fails with: Expected the "Forgotten state" drop-down menu to be shown now, but it is not shown
    Given I am on "/mistakes.html"
    Then the "Forgotten state" drop-down menu should be shown

  Scenario: A button that does not exist to hover over
    Fails with: Expected a button "Fish" to hover over, but there is none shown.
    Given I am on "/dropdown.html"
    When I hover over the "Fish" button
